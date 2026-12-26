// Umumiy ma'lumot qatlami.
// Firebase sozlangan bo'lsa Firestore bilan, aks holda demo localStorage bilan ishlaydi.
// Yozishdan keyin obunachilarga xabar beriladi, shuning uchun ro'yxatlar jonli yangilanadi.

import { useEffect, useRef, useState } from 'react';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { db, isFirebaseConfigured } from '../firebase/config.js';
import { ensureDemoData, saveDemoData } from './demo.js';

const listeners = new Map();

function emit(name) {
  const set = listeners.get(name);
  if (!set) return;
  [...set].forEach((callback) => callback());
}

if (typeof window !== 'undefined') {
  // Demo rejimda boshqa ochiq oynalar ham yangilanadi
  window.addEventListener('storage', () => {
    [...listeners.keys()].forEach((name) => emit(name));
  });
}

function demoList(name) {
  const data = ensureDemoData();
  return data[name] ?? [];
}

export async function listDocs(name, filterFn) {
  let items;
  if (isFirebaseConfigured) {
    const snap = await getDocs(collection(db, name));
    items = snap.docs.map((item) => ({ id: item.id, ...item.data() }));
  } else {
    items = demoList(name);
  }
  return filterFn ? items.filter(filterFn) : items;
}

export async function getDocItem(name, id) {
  if (!id) return null;
  if (isFirebaseConfigured) {
    const snap = await getDoc(doc(db, name, id));
    return snap.exists() ? { id: snap.id, ...snap.data() } : null;
  }
  return demoList(name).find((item) => item.id === id) ?? null;
}

// Taklif kodi kabi ID bo'yicha saqlanadigan hujjatni yozish (mavjud bo'lsa yangilash).
export async function setDocItem(name, id, data) {
  if (isFirebaseConfigured) {
    await setDoc(doc(db, name, id), data, { merge: true });
    return { id, ...data };
  }
  const demo = ensureDemoData();
  const list = demo[name] ?? [];
  const index = list.findIndex((item) => item.id === id);
  if (index >= 0) {
    list[index] = { ...list[index], ...data, id };
  } else {
    list.push({ id, ...data });
  }
  demo[name] = list;
  saveDemoData(demo);
  emit(name);
  return { id, ...data };
}

export async function addDocItem(name, data) {
  if (isFirebaseConfigured) {
    const ref = await addDoc(collection(db, name), data);
    return { id: ref.id, ...data };
  }
  const demo = ensureDemoData();
  const list = demo[name] ?? [];
  const id = `${name.slice(0, 2)}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
  const item = { id, ...data };
  demo[name] = [...list, item];
  saveDemoData(demo);
  emit(name);
  return item;
}

export async function updateDocItem(name, id, patch) {
  if (isFirebaseConfigured) {
    await updateDoc(doc(db, name, id), patch);
    return { id, ...patch };
  }
  const demo = ensureDemoData();
  const list = demo[name] ?? [];
  const index = list.findIndex((item) => item.id === id);
  if (index < 0) throw new Error("Yozuv topilmadi.");
  const updated = { ...list[index], ...patch, id };
  demo[name] = list.map((item, i) => (i === index ? updated : item));
  saveDemoData(demo);
  emit(name);
  return updated;
}

export async function removeDocItem(name, id) {
  if (isFirebaseConfigured) {
    await deleteDoc(doc(db, name, id));
    return;
  }
  const demo = ensureDemoData();
  demo[name] = (demo[name] ?? []).filter((item) => item.id !== id);
  saveDemoData(demo);
  emit(name);
}

// Kolleksiya o'zgarishlariga obuna. Qaytaradi: unsubscribe funksiyasi.
export function subscribeCollection(name, callback) {
  if (isFirebaseConfigured) {
    return onSnapshot(
      collection(db, name),
      (snap) => callback(snap.docs.map((item) => ({ id: item.id, ...item.data() }))),
      () => callback([])
    );
  }
  const reload = () => callback(demoList(name));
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
  const filterRef = useRef(filterFn);
  filterRef.current = filterFn;

  useEffect(() => {
    setLoading(true);
    const unsubscribe = subscribeCollection(name, (list) => {
      const filter = filterRef.current;
      setItems(filter ? list.filter(filter) : list);
      setLoading(false);
    });
    return unsubscribe;
  }, [name]);

  return { items, loading };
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
