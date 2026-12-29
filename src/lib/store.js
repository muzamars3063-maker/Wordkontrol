// Umumiy ma'lumot qatlami.
// Firebase sozlangan bo'lsa Firestore bilan, aks holda demo localStorage bilan ishlaydi.
// Yozishdan keyin obunachilarga xabar beriladi, shuning uchun ro'yxatlar jonli yangilanadi.

import { useEffect, useRef, useState } from 'react';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  query,
  runTransaction,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { db, isFirebaseConfigured } from '../firebase/config.js';
import { ensureDemoData, saveDemoData } from './demo.js';

const listeners = new Map();

export function notify(name) {
  const set = listeners.get(name);
  if (!set) return;
  [...set].forEach((callback) => callback());
}

if (typeof window !== 'undefined') {
  // Demo rejimda boshqa ochiq oynalar ham yangilanadi
  window.addEventListener('storage', () => {
    [...listeners.keys()].forEach((name) => notify(name));
  });
}

// Kim o'qiyapti. AuthProvider kirish va chiqishda o'rnatadi.
// Firestore qoidalari filtrsiz so'rovni rad etadi, shuning uchun admindan boshqa
// hamma faqat o'z kompaniyasini (mehmon esa faqat o'zinikini) so'raydi.
let scope = null;
export function setStoreScope(user) {
  scope = user ? { uid: user.uid, role: user.role, companyId: user.companyId } : null;
}

const GLOBAL_COLLECTIONS = new Set(['templates', 'announcements', 'pointRules']);
const GUEST_OWN_FIELD = { tasks: 'assigneeUid', pointHistory: 'uid', thanks: 'toUid' };

function scopedDocId(name) {
  if (!scope || scope.role === 'admin') return null;
  if (name === 'companies') return scope.companyId;
  if (name === 'users' && scope.role === 'mehmon') return scope.uid;
  return null;
}

const OWN_FOR_WORKERS = new Set(['timeEntries', 'workSessions', 'workClips']);

// equals: qo'shimcha tenglik shartlari, masalan { sessionId }.
function scopedQuery(name, equals = {}) {
  const base = collection(db, name);
  const extra = Object.entries(equals).map(([field, value]) => where(field, '==', value));
  if (!scope || scope.role === 'admin' || GLOBAL_COLLECTIONS.has(name)) return extra.length ? query(base, ...extra) : base;
  const filters = [where('companyId', '==', scope.companyId), ...extra];
  if (OWN_FOR_WORKERS.has(name) && (scope.role === 'xodim' || scope.role === 'mehmon')) {
    filters.push(where('uid', '==', scope.uid));
  }
  if (scope.role === 'mehmon' && GUEST_OWN_FIELD[name]) {
    filters.push(where(GUEST_OWN_FIELD[name], '==', scope.uid));
  }
  return query(base, ...filters);
}

// Demo'da foydalanuvchilar `uid` bilan, qolganlar `id` bilan saqlanadi.
const keyOf = (item) => item.id ?? item.uid;

// Firestore'da hujjat ID si uid bo'lgan foydalanuvchilarga `uid` maydonini qo'shamiz,
// shunda demo va Firebase rejimlarida bir xil shakl ishlatiladi.
function normalize(name, item) {
  if (!item) return item;
  return name === 'users' ? { ...item, uid: item.uid ?? item.id } : item;
}

const fromSnap = (name, snap) => normalize(name, { id: snap.id, ...snap.data() });

function demoList(name) {
  const data = ensureDemoData();
  return data[name] ?? [];
}

export function newId(name) {
  if (isFirebaseConfigured) return doc(collection(db, name)).id;
  return `${name.slice(0, 2)}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

export async function listDocs(name, filterFn, equals) {
  let items;
  if (isFirebaseConfigured) {
    const docId = scopedDocId(name);
    if (docId) {
      const snap = await getDoc(doc(db, name, docId));
      items = snap.exists() ? [fromSnap(name, snap)] : [];
    } else {
      const snap = await getDocs(scopedQuery(name, equals));
      items = snap.docs.map((item) => fromSnap(name, item));
    }
  } else {
    items = demoList(name).map((item) => normalize(name, item));
  }
  return filterFn ? items.filter(filterFn) : items;
}

export async function getDocItem(name, id) {
  if (!id) return null;
  if (isFirebaseConfigured) {
    const snap = await getDoc(doc(db, name, id));
    return snap.exists() ? fromSnap(name, snap) : null;
  }
  return normalize(name, demoList(name).find((item) => keyOf(item) === id) ?? null);
}

// ID bo'yicha saqlanadigan hujjatni yozish (mavjud bo'lsa yangilash).
export async function setDocItem(name, id, data) {
  if (isFirebaseConfigured) {
    await setDoc(doc(db, name, id), data, { merge: true });
    return { id, ...data };
  }
  const demo = ensureDemoData();
  const list = demo[name] ?? [];
  const index = list.findIndex((item) => keyOf(item) === id);
  if (index >= 0) list[index] = { ...list[index], ...data };
  else list.push({ id, ...data });
  demo[name] = list;
  saveDemoData(demo);
  notify(name);
  return { id, ...data };
}

export async function addDocItem(name, data) {
  const id = newId(name);
  await createMany([{ name, id, data }]);
  return { id, ...data };
}

// Bir nechta yangi hujjatni bitta amalda yozadi: yo hammasi, yo hech biri.
export async function createMany(writes) {
  if (isFirebaseConfigured) {
    const batch = writeBatch(db);
    writes.forEach((item) => batch.set(doc(db, item.name, item.id), item.data));
    await batch.commit();
    return;
  }
  const demo = ensureDemoData();
  writes.forEach((item) => {
    demo[item.name] = [...(demo[item.name] ?? []), { id: item.id, ...item.data }];
  });
  saveDemoData(demo);
  new Set(writes.map((item) => item.name)).forEach(notify);
}

// Hujjatning hozirgi holatini o'qib, tekshirib, bitta amalda yozadi.
// build(current) -> { patch, creates?: [{ name, id, data }] }. Xato tashlasa hech narsa yozilmaydi.
export async function transact(name, id, build) {
  const missing = 'Yozuv topilmadi.';
  if (isFirebaseConfigured) {
    await runTransaction(db, async (transaction) => {
      const ref = doc(db, name, id);
      const snap = await transaction.get(ref);
      if (!snap.exists()) throw new Error(missing);
      const { patch, creates = [] } = build(fromSnap(name, snap));
      transaction.update(ref, patch);
      creates.forEach((item) => transaction.set(doc(db, item.name, item.id), item.data));
    });
    return;
  }
  const demo = ensureDemoData();
  const current = (demo[name] ?? []).find((item) => keyOf(item) === id);
  if (!current) throw new Error(missing);
  const { patch, creates = [] } = build(normalize(name, current));
  Object.assign(current, patch);
  creates.forEach((item) => {
    const rest = (demo[item.name] ?? []).filter((old) => keyOf(old) !== item.id);
    demo[item.name] = [...rest, { id: item.id, ...item.data }];
  });
  saveDemoData(demo);
  new Set([name, ...creates.map((item) => item.name)]).forEach(notify);
}

export async function updateDocItem(name, id, patch) {
  if (isFirebaseConfigured) {
    await updateDoc(doc(db, name, id), patch);
    return;
  }
  await transact(name, id, () => ({ patch }));
}

export async function removeDocItem(name, id) {
  if (isFirebaseConfigured) {
    await deleteDoc(doc(db, name, id));
    return;
  }
  const demo = ensureDemoData();
  demo[name] = (demo[name] ?? []).filter((item) => keyOf(item) !== id);
  saveDemoData(demo);
  notify(name);
}

// Kolleksiya o'zgarishlariga obuna. Qaytaradi: unsubscribe funksiyasi.
export function subscribeCollection(name, callback, onError) {
  if (isFirebaseConfigured) {
    const fail = (error) => {
      console.error(`"${name}" o'qilmadi:`, error);
      callback([]);
      onError?.(error);
    };
    const docId = scopedDocId(name);
    if (docId) {
      return onSnapshot(
        doc(db, name, docId),
        (snap) => callback(snap.exists() ? [fromSnap(name, snap)] : []),
        fail
      );
    }
    return onSnapshot(
      scopedQuery(name),
      (snap) => callback(snap.docs.map((item) => fromSnap(name, item))),
      fail
    );
  }
  const reload = () => callback(demoList(name).map((item) => normalize(name, item)));
  if (!listeners.has(name)) listeners.set(name, new Set());
  listeners.get(name).add(reload);
  reload();
  return () => {
    listeners.get(name)?.delete(reload);
  };
}

// React hook: kolleksiyani jonli o'qish. filterFn — element bo'yicha shart.
export function useCollection(name, filterFn) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const filterRef = useRef(filterFn);
  filterRef.current = filterFn;

  useEffect(() => {
    setLoading(true);
    setError(null);
    const unsubscribe = subscribeCollection(
      name,
      (list) => {
        const filter = filterRef.current;
        setItems(filter ? list.filter(filter) : list);
        setLoading(false);
      },
      setError
    );
    return unsubscribe;
  }, [name]);

  return { items, loading, error };
}

// Jurnalga yozuv qo'shish (admin "E'lonlar va jurnal" bo'limida ko'rinadi).
export async function logJournal(actor, action, detail, companyId = null) {
  try {
    await addDocItem('journals', {
      actorUid: actor?.uid ?? 'system',
      actorName: actor?.name ?? 'Tizim',
      companyId,
      action,
      detail,
      createdAt: new Date().toISOString(),
    });
  } catch {
    // jurnal xatosi asosiy amalni to'xtatmaydi
  }
}
