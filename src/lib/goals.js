// Maqsadlar ma'lumotlari (bo'lim egasi: Mubina). Sahifalar bazaga faqat shu fayl orqali murojaat qiladi.
// DIQQAT: tekshiruvlar himoya emas; goals uchun qoidalar firestore.rules da bo'lishi shart.
import { collection, doc, limit, onSnapshot, query, serverTimestamp, setDoc, where } from 'firebase/firestore';
import { db, isFirebaseConfigured } from '../firebase/config.js';
import { ensureDemoData, saveDemoData } from './demo.js';

const LIST_LIMIT = 50;
const SEND_TIMEOUT_MS = 15000;
export const TITLE_MIN = 3;
export const TITLE_MAX = 80;
const DEMO_STORAGE_KEY = 'birga:demo:v1';
const SAVE_FAILED = "Maqsad saqlanmadi. Internetni tekshirib, qayta urinib ko'ring.";
const SAVE_SLOW = "Internet sekin. Sahifani yopmang: biroz kutib, ro'yxatni tekshiring.";
// Demo rejimda shu oynadagi kuzatuvchilar ('storage' hodisasi faqat boshqa oynalarga boradi).
const demoListeners = new Set();

// Har forma uchun bitta ID: qayta bosilganda ikkinchi maqsad yaratilmaydi.
export function newGoalId() {
  return isFirebaseConfigured ? doc(collection(db, 'goals')).id : `g-${Date.now().toString(36)}`;
}

// Toshkent bo'yicha bugungi sana, 'YYYY-MM-DD'.
export function todayInTashkent(now = new Date()) {
  return new Date(now.getTime() + 5 * 60 * 60 * 1000).toISOString().slice(0, 10);
}

// Maqsad foizi: qabul qilingan ('done') vazifalar / bekor qilinmagan hamma vazifalar.
export function goalProgress(goalId, tasks) {
  const linked = tasks.filter((task) => task.goalId === goalId && task.status !== 'cancelled');
  const done = linked.filter((task) => task.status === 'done').length;
  return { done, total: linked.length, percent: linked.length ? (done * 100) / linked.length : 0 };
}

// Forma xatolari: { title?, ownerId?, deadline? }. Bo'sh obyekt - hammasi to'g'ri.
export function goalErrors({ title, ownerId, deadline }, members, now = new Date()) {
  const errors = {};
  const name = String(title ?? '').trim();
  if (name.length < TITLE_MIN || name.length > TITLE_MAX) {
    errors.title = `Nomi ${TITLE_MIN}-${TITLE_MAX} belgidan iborat bo'lsin.`;
  }
  if (!members.some((member) => member.uid === ownerId)) errors.ownerId = "Mas'ulni tanlang.";

  const day = String(deadline ?? '');
  const date = new Date(`${day}T00:00:00Z`);
  const valid = /^\d{4}-\d{2}-\d{2}$/.test(day) && !Number.isNaN(date.getTime()) && date.toISOString().startsWith(day);
  if (!valid) errors.deadline = 'Muddatni tanlang.';
  else if (day < todayInTashkent(now)) errors.deadline = "Muddat o'tgan sana bo'lmasin.";
  return errors;
}

const byDeadline = (a, b) => String(a.deadline).localeCompare(String(b.deadline));

// Maqsadlar va vazifalarni jonli kuzatadi. onData({ company, goals, tasks, members }) chaqiriladi.
// Qaytgan funksiya kuzatuvni to'xtatadi.
export function subscribeGoals({ companyId, canManage }, onData, onError) {
  if (!companyId) {
    onData(null);
    return () => {};
  }

  if (!isFirebaseConfigured) {
    const emit = () => {
      try {
        const data = ensureDemoData();
        const company = data.companies.find((item) => item.id === companyId);
        if (!company) return onData(null);
        return onData({
          company,
          goals: (data.goals ?? []).filter((item) => item.companyId === companyId).sort(byDeadline),
          tasks: data.tasks.filter((item) => item.companyId === companyId),
          members: data.users.filter((user) => user.companyId === companyId && !user.blocked),
        });
      } catch (error) {
        return onError(error);
      }
    };
    // Boshqa oynadagi o'zgarish ham darhol ko'rinadi.
    const onStorage = (event) => {
      if (event.key === DEMO_STORAGE_KEY) emit();
    };
    window.addEventListener('storage', onStorage);
    demoListeners.add(emit);
    emit();
    return () => {
      demoListeners.delete(emit);
      window.removeEventListener('storage', onStorage);
    };
  }

  const parts = { company: undefined, goals: null, tasks: null, members: canManage ? null : [] };
  const publish = () => {
    if (parts.company === undefined || !parts.goals || !parts.tasks || !parts.members) return;
    onData(parts.company ? { ...parts, goals: [...parts.goals].sort(byDeadline) } : null);
  };
  const own = where('companyId', '==', companyId);
  const stops = [];
  let failed = false;
  // Bittasi xato bersa hamma kuzatuv to'xtaydi, eskirgan ma'lumot ko'rsatilmaydi.
  const stopAll = () => stops.forEach((stop) => stop());
  const fail = (error) => {
    failed = true;
    stopAll();
    onError(error);
  };
  const listen = (source, key, read) =>
    stops.push(
      onSnapshot(
        source,
        (snap) => {
          if (failed) return;
          parts[key] = read(snap);
          publish();
        },
        fail
      )
    );
  const rows = (snap) => snap.docs.map((item) => ({ id: item.id, ...item.data() }));

  listen(query(collection(db, 'goals'), own, limit(LIST_LIMIT)), 'goals', rows);
  // Vazifalarda limit yo'q: 50 talik chegara foizni noto'g'ri qiladi.
  listen(query(collection(db, 'tasks'), own), 'tasks', rows);
  listen(doc(db, 'companies', companyId), 'company', (snap) => (snap.exists() ? snap.data() : null));
  // Xodimlar ro'yxatini faqat direktor o'qiy oladi (firestore.rules).
  if (canManage) {
    listen(query(collection(db, 'users'), own), 'members', (snap) =>
      snap.docs.map((item) => ({ uid: item.id, ...item.data() })).filter((user) => !user.blocked)
    );
  }
  return stopAll;
}

export async function createGoal({ id, companyId, title, ownerId, deadline }, members) {
  const problems = Object.values(goalErrors({ title, ownerId, deadline }, members));
  if (problems.length) throw new Error(problems[0]);

  const goal = {
    companyId,
    title: title.trim(),
    ownerId,
    // Xodim boshqa profillarni o'qiy olmaydi, shuning uchun ism ham saqlanadi.
    ownerName: members.find((member) => member.uid === ownerId).name ?? '',
    deadline,
  };

  if (!isFirebaseConfigured) {
    const data = ensureDemoData();
    const others = (data.goals ?? []).filter((item) => item.id !== id);
    data.goals = [...others, { ...goal, id, createdAt: new Date().toISOString() }];
    saveDemoData(data);
    demoListeners.forEach((emit) => emit());
    return;
  }

  let timer;
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new Error(SAVE_SLOW)), SEND_TIMEOUT_MS);
  });
  try {
    await Promise.race([setDoc(doc(db, 'goals', id), { ...goal, createdAt: serverTimestamp() }), timeout]);
  } catch (error) {
    throw new Error(error.message === SAVE_SLOW ? SAVE_SLOW : SAVE_FAILED);
  } finally {
    clearTimeout(timer);
  }
}
