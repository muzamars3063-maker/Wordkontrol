import {
  addDoc,
  collection,
  doc,
  getDocs,
  onSnapshot,
  query,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { db, isFirebaseConfigured } from '../firebase/config.js';
import { ensureDemoData, saveDemoData } from './demo.js';

// Doska ustunlari — asosiy sahifadagi 4 bosqich.
export const TASK_COLUMNS = [
  { key: 'todo', label: 'Yangi', dot: '#8c8ca1', bgSoft: 'bg-slate-500/10', ring: 'ring-slate-400/40' },
  { key: 'doing', label: 'Ishda', dot: '#635bff', bgSoft: 'bg-[#635bff]/10', ring: 'ring-[#635bff]/50' },
  { key: 'review', label: 'Tekshiruvda', dot: '#f59e0b', bgSoft: 'bg-amber-500/10', ring: 'ring-amber-400/40' },
  { key: 'done', label: 'Qabul qilindi', dot: '#10b981', bgSoft: 'bg-emerald-500/10', ring: 'ring-emerald-500/40' },
];

export const COLUMN_MAP = Object.fromEntries(TASK_COLUMNS.map((col) => [col.key, col]));

export const STATUS_LABELS = {
  todo: 'Yangi',
  doing: 'Ishda',
  review: 'Tekshiruvda',
  done: 'Qabul qilindi',
  cancelled: 'Bekor qilingan',
};

// Daraja va ball qoidalari.
export const TASK_LEVELS = [
  { key: 'easy', label: 'Oson', points: 5, badgeClass: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/25' },
  { key: 'medium', label: "O'rta", points: 10, badgeClass: 'bg-amber-500/15 text-amber-400 border-amber-500/25' },
  { key: 'hard', label: 'Qiyin', points: 20, badgeClass: 'bg-rose-500/15 text-rose-400 border-rose-500/25' },
];

export const LEVEL_MAP = Object.fromEntries(TASK_LEVELS.map((level) => [level.key, level]));

export const ALL_ASSIGNEES_VALUE = '__all__';

// Tayyor vazifa shablonlari (Admin panel -> Shablonlar).
export const TASK_TEMPLATES = [
  {
    id: 'oshxona',
    name: 'Oshxona',
    initial: 'O',
    description: 'Kafe va oshxona jamoasi uchun kundalik hamda haftalik tayyor vazifalar.',
    accentClass: 'bg-[#635bff]/15 text-[#9d98ff] border border-[#635bff]/30',
    tasks: [
      { title: 'Menyu narxini yangilash', description: "Yangi mavsum narxlarini menyu va kassada tekshirib yangilash.", level: 'easy', dueOffsetDays: 1 },
      { title: 'Muzlatgich haroratini tekshirish', description: "Ertalab va kechqurun barcha muzlatgichlar haroratini jurnalga yozish.", level: 'easy', dueOffsetDays: 0 },
      { title: 'Mahsulotlar qoldig\'ini sanash', description: "Un, yog', go'sht va sabzavotlar zaxirasini tekshirib buyurtma ro'yxati tuzish.", level: 'medium', dueOffsetDays: 1 },
      { title: 'Oshxona jihozlarini tozalash', description: "Plita, dudbo'ron va ish stollarini sanitariya talablariga ko'ra tozalash.", level: 'medium', dueOffsetDays: 0 },
      { title: 'Yangi stollarni joylash', description: "Zaldagi stollarni mijozlar uchun qulay qilib tartibga solish.", level: 'medium', dueOffsetDays: 2 },
      { title: 'Instagram uchun 5 ta rasm', description: "Eng mashhur 5 ta taomdan yorug' va sifatli rasmga olish.", level: 'medium', dueOffsetDays: 2 },
      { title: 'Yetkazib beruvchi bilan hisob-kitob', description: "Haftalik kelgan mahsulotlar hujjatini solishtirish va tasdiqlash.", level: 'hard', dueOffsetDays: 3 },
      { title: 'Sanitariya tekshiruvi hujjatlari', description: "Xodimlar tibbiy daftarchalari va jurnal yozuvlarini to'liq ko'zdan kechirish.", level: 'hard', dueOffsetDays: 5 },
    ],
  },
  {
    id: 'dokon',
    name: "Do'kon",
    initial: 'D',
    description: 'Savdo zali, ombor va kassa uchun tayyor ishlar to\'plami.',
    accentClass: 'bg-amber-500/15 text-amber-400 border border-amber-500/30',
    tasks: [
      { title: 'Ombor hisobi', description: "Kirim-chiqim hujjatlarini qoldiq bilan solishtirib hisobot topshirish.", level: 'hard', dueOffsetDays: 2 },
      { title: 'Vitrina tartibga solish', description: "Yangi kelgan mahsulotlarni old qatorga chiroyli qilib terish.", level: 'easy', dueOffsetDays: 0 },
      { title: 'Narx yorliqlarini tekshirish', description: "Barcha javonlardagi narxlar kassa bazasi bilan mosligini ko'rish.", level: 'easy', dueOffsetDays: 1 },
      { title: 'Kassa hisobotini topshirish', description: "Kunlik naqd va karta tushumlarini solishtirib direktor bilan tasdiqlash.", level: 'medium', dueOffsetDays: 0 },
      { title: 'Kam qolgan tovarlarga buyurtma', description: "Eng tez sotiladigan mahsulotlar bo'yicha yetkazib beruvchiga so'rov yuborish.", level: 'medium', dueOffsetDays: 2 },
      { title: 'Mijozlar fikrlarini yig\'ish', description: "Eng ko'p so'ralgan mahsulot va shikoyatlarni qisqa ro'yxat qilish.", level: 'easy', dueOffsetDays: 4 },
    ],
  },
  {
    id: 'it',
    name: 'IT',
    initial: 'I',
    description: 'Dasturchilar va texnik kafedra jamoasi uchun tayyor vazifalar.',
    accentClass: 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30',
    tasks: [
      { title: 'Kodni tekshirish (PR review)', description: "Ochiq pull request'larni sifat, xavfsizlik va uslub bo'yicha ko'rib chiqish.", level: 'medium', dueOffsetDays: 1 },
      { title: 'Testlarni yozish', description: "Asosiy funksiyalar va edge case'lar uchun avtomatik testlar qo'shish.", level: 'medium', dueOffsetDays: 3 },
      { title: 'Server zaxira nusxasi', description: "Ma'lumotlar bazasidan avtomatik backup ishlayotganini tekshirish.", level: 'hard', dueOffsetDays: 1 },
      { title: 'Xavfsizlik qoidalarini tekshirish', description: "Firestore va API ruxsatlarini rol kesimida qayta ko'rib chiqish.", level: 'hard', dueOffsetDays: 4 },
      { title: 'Bug-reportlarni saralash', description: "Foydalanuvchilardan kelgan xatoliklarni muhimlik darajasiga ko'ra guruhlash.", level: 'easy', dueOffsetDays: 0 },
      { title: 'Texnik hujjatni yangilash', description: "README va API qo'llanmasiga oxirgi o'zgarishlarni kiritish.", level: 'easy', dueOffsetDays: 2 },
      { title: 'Reliz tayyorlash', description: "Production build olib, asosiy oqimlarni tekshirib chiqish.", level: 'hard', dueOffsetDays: 5 },
    ],
  },
];

// Demo rejimida tablar va oynalar orasida real-vaqt sinxronizatsiya.
const SYNC_CHANNEL_NAME = 'birga:tasks-sync';
const DEMO_SEED_FLAG = 'birga:tasks-board-seeded:v1';
const localListeners = new Set();
let syncChannel = null;

function getSyncChannel() {
  if (typeof window === 'undefined' || typeof BroadcastChannel === 'undefined') return null;
  if (!syncChannel) {
    syncChannel = new BroadcastChannel(SYNC_CHANNEL_NAME);
  }
  return syncChannel;
}

function broadcastDemoChange(companyId) {
  const payload = { companyId, ts: Date.now() };
  localListeners.forEach((listener) => {
    try {
      listener(payload);
    } catch {
      // listener xatosi boshqalarga ta'sir qilmasin
    }
  });
  const channel = getSyncChannel();
  if (channel) {
    try {
      channel.postMessage(payload);
    } catch {
      // yopilgan kanal xatosini e'tiborsiz qoldiramiz
    }
  }
}

// Sana yordamchi funksiyalari.
export function todayIso() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function addDaysIso(offsetDays) {
  const date = new Date();
  date.setDate(date.getDate() + offsetDays);
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function parseIsoDay(iso) {
  if (!iso || typeof iso !== 'string') return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso);
  if (!match) return null;
  const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  return Number.isNaN(date.getTime()) ? null : date;
}

export function overdueDays(task) {
  if (!task?.dueDate) return 0;
  if (task.status === 'done' || task.status === 'cancelled') return 0;
  const due = parseIsoDay(task.dueDate);
  const today = parseIsoDay(todayIso());
  if (!due || !today) return 0;
  const diff = Math.round((today.getTime() - due.getTime()) / (1000 * 60 * 60 * 24));
  return diff > 0 ? diff : 0;
}

export function isTaskOverdue(task) {
  return overdueDays(task) > 0;
}

export function isDueToday(task) {
  return Boolean(task?.dueDate) && task.dueDate.slice(0, 10) === todayIso();
}

export function isDueThisWeek(task) {
  if (!task?.dueDate) return false;
  const due = parseIsoDay(task.dueDate);
  const today = parseIsoDay(todayIso());
  if (!due || !today) return false;
  const diff = Math.round((due.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
  return diff >= 0 && diff <= 7;
}

export function isDueUpcoming(task) {
  if (!task?.dueDate) return false;
  const due = parseIsoDay(task.dueDate);
  const today = parseIsoDay(todayIso());
  if (!due || !today) return false;
  return due.getTime() > today.getTime();
}

export function formatDueDate(dueDate) {
  if (!dueDate) return 'Muddat yo\'q';
  const iso = dueDate.slice(0, 10);
  if (iso === todayIso()) return 'Bugun';
  if (iso === addDaysIso(1)) return 'Ertaga';
  if (iso === addDaysIso(-1)) return 'Kecha';
  const parts = iso.split('-');
  if (parts.length !== 3) return iso;
  return `${parts[2]}.${parts[1]}.${parts[0]}`;
}

export function levelFromPoints(points) {
  const num = Number(points) || 5;
  if (num >= 20) return 'hard';
  if (num >= 10) return 'medium';
  return 'easy';
}

export function normalizeTask(raw) {
  const level = raw.level && LEVEL_MAP[raw.level] ? raw.level : levelFromPoints(raw.points);
  const points = Number(raw.points) || LEVEL_MAP[level].points;
  const status = STATUS_LABELS[raw.status] ? raw.status : 'todo';
  return {
    ...raw,
    title: raw.title ?? 'Nomsiz vazifa',
    description: raw.description ?? '',
    level,
    points,
    status,
    dueDate: raw.dueDate ?? '',
    cancelReason: raw.cancelReason ?? '',
    assigneeUid: raw.assigneeUid ?? '',
  };
}

// Kechikkan vazifalar har doim ro'yxatning tepasida chiqadi.
export function sortTasksOverdueFirst(tasks) {
  return [...tasks].sort((a, b) => {
    const aCancelled = a.status === 'cancelled' ? 1 : 0;
    const bCancelled = b.status === 'cancelled' ? 1 : 0;
    if (aCancelled !== bCancelled) return aCancelled - bCancelled;

    const aOver = overdueDays(a);
    const bOver = overdueDays(b);
    if (aOver !== bOver) return bOver - aOver;

    const aDone = a.status === 'done' ? 1 : 0;
    const bDone = b.status === 'done' ? 1 : 0;
    if (aDone !== bDone) return aDone - bDone;

    const aDue = a.dueDate || '9999-12-31';
    const bDue = b.dueDate || '9999-12-31';
    if (aDue !== bDue) return aDue.localeCompare(bDue);

    return (b.updatedAt || b.createdAt || '').localeCompare(a.updatedAt || a.createdAt || '');
  });
}

export function filterTasks(tasks, { search = '', assigneeUid = 'all', dueFilter = 'all', statusFilter = 'all' } = {}) {
  const q = search.trim().toLowerCase();

  return tasks.filter((task) => {
    if (statusFilter !== 'all' && task.status !== statusFilter) return false;
    if (assigneeUid !== 'all' && task.assigneeUid !== assigneeUid) return false;

    if (dueFilter === 'overdue' && !isTaskOverdue(task)) return false;
    if (dueFilter === 'today' && !isDueToday(task)) return false;
    if (dueFilter === 'week' && !isDueThisWeek(task)) return false;
    if (dueFilter === 'upcoming' && !isDueUpcoming(task)) return false;
    if (dueFilter === 'none' && task.dueDate) return false;

    if (q) {
      const hay = [
        task.title,
        task.description,
        task.assigneeName,
        task.cancelReason,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      if (!hay.includes(q)) return false;
    }

    return true;
  });
}

// Demo ma'lumotlarini birinchi ochilishda doska uchun boyitish.
function ensureSeededDemoTasks() {
  const data = ensureDemoData();
  let alreadySeeded = false;
  try {
    alreadySeeded = localStorage.getItem(DEMO_SEED_FLAG) === '1';
  } catch {
    alreadySeeded = false;
  }

  if (alreadySeeded) return data;

  const kafedraUsers = data.users.filter((u) => u.companyId === 'c-kafedra' && u.role === 'xodim');
  const firstEmployee = kafedraUsers[0]?.uid ?? 'c-kafedra-u1';
  const secondEmployee = kafedraUsers[1]?.uid ?? firstEmployee;
  const thirdEmployee = kafedraUsers[2]?.uid ?? firstEmployee;
  const fourthEmployee = kafedraUsers[3]?.uid ?? secondEmployee;

  const existingIds = new Set(data.tasks.map((t) => t.id));
  const now = new Date().toISOString();

  // Eski demo vazifalarga ham muddat va daraja qo'shib qo'yamiz.
  data.tasks = data.tasks.map((task, idx) => {
    if (task.dueDate !== undefined && task.level !== undefined) return task;
    const offsets = [-2, 0, 1, 3, -1, 2];
    const level = levelFromPoints(task.points);
    return {
      ...task,
      description: task.description || "Kafedra ish rejasi doirasidagi vazifa.",
      level,
      dueDate: task.dueDate || addDaysIso(offsets[idx % offsets.length]),
      updatedAt: task.updatedAt || now,
    };
  });

  // Asosiy demo kompaniyaga skrinshotga mos 4 ta namunaviy karta + 1 ta kechikkan karta qo'shamiz.
  const extras = [
    {
      id: 't-board-1',
      companyId: 'c-kafedra',
      title: 'Menyu narxini yangilash',
      description: "Yangi narxlarni jadvalda va kassada solishtirib yangilab chiqish.",
      assigneeUid: firstEmployee,
      status: 'todo',
      level: 'easy',
      points: 5,
      dueDate: addDaysIso(-2),
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 't-board-2',
      companyId: 'c-kafedra',
      title: 'Yangi stollarni joylash',
      description: "Asosiy zalga kelgan stollarni xavfsizlik va qulaylik bo'yicha joylashtirish.",
      assigneeUid: secondEmployee,
      status: 'doing',
      level: 'medium',
      points: 10,
      dueDate: addDaysIso(0),
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 't-board-3',
      companyId: 'c-kafedra',
      title: 'Instagram uchun 5 ta rasm',
      description: "Jamoaning kundalik ish jarayonidan sifatli 5 ta kadr tayyorlash.",
      assigneeUid: thirdEmployee,
      status: 'review',
      level: 'medium',
      points: 10,
      dueDate: addDaysIso(1),
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 't-board-4',
      companyId: 'c-kafedra',
      title: 'Ombor hisobi',
      description: "Haftalik kirim-chiqim ma'lumotlarini yakunlab direktor tasdig'idan o'tkazish.",
      assigneeUid: fourthEmployee,
      status: 'done',
      level: 'hard',
      points: 20,
      dueDate: addDaysIso(-1),
      createdAt: now,
      updatedAt: now,
    },
  ];

  extras.forEach((task) => {
    if (!existingIds.has(task.id)) data.tasks.push(task);
  });

  saveDemoData(data);
  try {
    localStorage.setItem(DEMO_SEED_FLAG, '1');
  } catch {
    // e'tiborsiz qoldiramiz
  }
  return data;
}

// Xodim ruxsati tekshiruvi.
export function canMoveTask(actor, task, nextStatus) {
  if (!actor || !task) return { ok: false, reason: 'Ruxsat topilmadi.' };
  if (actor.role === 'admin' || actor.role === 'direktor') {
    return { ok: true };
  }
  if (actor.role === 'xodim') {
    if (task.assigneeUid !== actor.uid) {
      return { ok: false, reason: "Faqat o'zingizga biriktirilgan vazifani ko'chira olasiz." };
    }
    if (task.status === 'cancelled') {
      return { ok: false, reason: "Bekor qilingan vazifani ko'chirib bo'lmaydi." };
    }
    if (task.status === 'done') {
      return { ok: false, reason: "Qabul qilingan vazifani xodim o'zgartira olmaydi." };
    }
    if (nextStatus === 'done') {
      return {
        ok: false,
        reason: "Xodim o'zi \"Qabul qilindi\" ustuniga sura olmaydi. Avval \"Tekshiruvda\" ustuniga qo'ying.",
      };
    }
    return { ok: true };
  }
  return { ok: false, reason: 'Ruxsat berilmagan.' };
}

export async function listCompanies() {
  if (isFirebaseConfigured) {
    const snap = await getDocs(collection(db, 'companies'));
    return snap.docs.map((item) => ({ id: item.id, ...item.data() }));
  }
  return ensureSeededDemoTasks().companies;
}

export async function listCompanyMembers(companyId) {
  if (!companyId) return [];
  if (isFirebaseConfigured) {
    const q = query(collection(db, 'users'), where('companyId', '==', companyId));
    const snap = await getDocs(q);
    return snap.docs
      .map((item) => ({ uid: item.id, ...item.data() }))
      .sort((a, b) => (a.name || '').localeCompare(b.name || ''));
  }
  return ensureSeededDemoTasks()
    .users.filter((u) => u.companyId === companyId)
    .sort((a, b) => (a.name || '').localeCompare(b.name || ''));
}

// Vazifalarni real-vaqtda kuzatish (Firestore onSnapshot yoki BroadcastChannel + storage).
export function subscribeTasks(companyId, onTasks, onError) {
  if (!companyId) {
    onTasks([]);
    return () => {};
  }

  if (isFirebaseConfigured) {
    const q = query(collection(db, 'tasks'), where('companyId', '==', companyId));
    return onSnapshot(
      q,
      (snapshot) => {
        const list = snapshot.docs.map((item) => normalizeTask({ id: item.id, ...item.data() }));
        onTasks(list);
      },
      (err) => {
        if (onError) onError(err);
      }
    );
  }

  function emitFromDemo() {
    try {
      const data = ensureSeededDemoTasks();
      const userNames = new Map(data.users.map((u) => [u.uid, u.name]));
      const list = data.tasks
        .filter((t) => t.companyId === companyId)
        .map((t) =>
          normalizeTask({
            ...t,
            assigneeName: userNames.get(t.assigneeUid) || t.assigneeName || 'Biriktirilmagan',
          })
        );
      onTasks(list);
    } catch (err) {
      if (onError) onError(err);
    }
  }

  emitFromDemo();

  const localListener = (payload) => {
    if (!payload?.companyId || payload.companyId === companyId) emitFromDemo();
  };
  localListeners.add(localListener);

  const channel = getSyncChannel();
  const handleChannelMessage = (event) => {
    if (!event?.data?.companyId || event.data.companyId === companyId) {
      emitFromDemo();
    }
  };
  if (channel) {
    channel.addEventListener('message', handleChannelMessage);
  }

  const handleStorage = (event) => {
    if (!event.key || event.key === 'birga:demo:v1') {
      emitFromDemo();
    }
  };
  window.addEventListener('storage', handleStorage);

  return () => {
    localListeners.delete(localListener);
    if (channel) {
      channel.removeEventListener('message', handleChannelMessage);
    }
    window.removeEventListener('storage', handleStorage);
  };
}

// Yangi vazifa ochish. "Hammaga" tanlansa har bir xodimga alohida vazifa yaratiladi.
export async function createTask({
  companyId,
  title,
  description = '',
  dueDate = '',
  level = 'medium',
  assigneeUid,
  createdBy = '',
  members = [],
}) {
  const cleanTitle = title.trim();
  if (!cleanTitle) throw new Error('Vazifa nomini kiriting.');
  if (!companyId) throw new Error('Kompaniya tanlanmagan.');

  const levelMeta = LEVEL_MAP[level] ?? LEVEL_MAP.medium;
  const now = new Date().toISOString();

  let targetMembers = [];
  if (assigneeUid === ALL_ASSIGNEES_VALUE) {
    const employees = members.filter((m) => m.role === 'xodim');
    targetMembers = employees.length > 0 ? employees : members;
    if (targetMembers.length === 0) {
      throw new Error('Kompaniyada birorta ham xodim topilmadi.');
    }
  } else {
    const selected = members.find((m) => m.uid === assigneeUid);
    targetMembers = [{ uid: assigneeUid || '', name: selected?.name || '' }];
  }

  const groupId = assigneeUid === ALL_ASSIGNEES_VALUE ? `grp-${Date.now().toString(36)}` : null;

  if (isFirebaseConfigured) {
    const batch = writeBatch(db);
    targetMembers.forEach((member) => {
      const ref = doc(collection(db, 'tasks'));
      batch.set(ref, {
        companyId,
        title: cleanTitle,
        description: description.trim(),
        dueDate: dueDate || '',
        level: levelMeta.key,
        points: levelMeta.points,
        assigneeUid: member.uid,
        assigneeName: member.name || '',
        status: 'todo',
        createdBy,
        groupId,
        createdAt: now,
        updatedAt: now,
      });
    });
    await batch.commit();
    return { count: targetMembers.length };
  }

  const data = ensureSeededDemoTasks();
  targetMembers.forEach((member, idx) => {
    data.tasks.push({
      id: `t-${Date.now().toString(36)}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
      companyId,
      title: cleanTitle,
      description: description.trim(),
      dueDate: dueDate || '',
      level: levelMeta.key,
      points: levelMeta.points,
      assigneeUid: member.uid,
      assigneeName: member.name || '',
      status: 'todo',
      createdBy,
      groupId,
      createdAt: now,
      updatedAt: now,
    });
  });
  saveDemoData(data);
  broadcastDemoChange(companyId);
  return { count: targetMembers.length };
}

export async function updateTask(taskId, patch, companyId) {
  const level = patch.level && LEVEL_MAP[patch.level] ? patch.level : undefined;
  const cleanPatch = {
    ...(patch.title !== undefined ? { title: patch.title.trim() } : {}),
    ...(patch.description !== undefined ? { description: patch.description.trim() } : {}),
    ...(patch.dueDate !== undefined ? { dueDate: patch.dueDate } : {}),
    ...(patch.assigneeUid !== undefined ? { assigneeUid: patch.assigneeUid } : {}),
    ...(patch.assigneeName !== undefined ? { assigneeName: patch.assigneeName } : {}),
    ...(level ? { level, points: LEVEL_MAP[level].points } : {}),
    updatedAt: new Date().toISOString(),
  };

  if (cleanPatch.title !== undefined && !cleanPatch.title) {
    throw new Error('Vazifa nomi bo\'sh bo\'lishi mumkin emas.');
  }

  if (isFirebaseConfigured) {
    await updateDoc(doc(db, 'tasks', taskId), cleanPatch);
    return;
  }

  const data = ensureSeededDemoTasks();
  const idx = data.tasks.findIndex((t) => t.id === taskId);
  if (idx === -1) throw new Error('Vazifa topilmadi.');
  data.tasks[idx] = { ...data.tasks[idx], ...cleanPatch };
  saveDemoData(data);
  broadcastDemoChange(companyId || data.tasks[idx].companyId);
}

export async function moveTaskStatus(task, nextStatus, actor) {
  const check = canMoveTask(actor, task, nextStatus);
  if (!check.ok) {
    throw new Error(check.reason);
  }
  if (task.status === nextStatus) return;

  const now = new Date().toISOString();

  if (isFirebaseConfigured) {
    const patch = actor.role === 'xodim'
      ? { status: nextStatus }
      : { status: nextStatus, updatedAt: now };
    await updateDoc(doc(db, 'tasks', task.id), patch);
    return;
  }

  const data = ensureSeededDemoTasks();
  const idx = data.tasks.findIndex((t) => t.id === task.id);
  if (idx === -1) throw new Error('Vazifa topilmadi.');
  data.tasks[idx] = { ...data.tasks[idx], status: nextStatus, updatedAt: now };
  saveDemoData(data);
  broadcastDemoChange(task.companyId);
}

export async function cancelTask(task, reason, actor) {
  const cleanReason = reason.trim();
  if (!cleanReason) {
    throw new Error('Bekor qilish sababini yozing.');
  }
  if (actor?.role === 'xodim') {
    throw new Error('Vazifani faqat direktor yoki admin bekor qila oladi.');
  }
  const now = new Date().toISOString();
  const patch = {
    status: 'cancelled',
    cancelReason: cleanReason,
    cancelledAt: now,
    cancelledBy: actor?.name || actor?.email || '',
    updatedAt: now,
  };

  if (isFirebaseConfigured) {
    await updateDoc(doc(db, 'tasks', task.id), patch);
    return;
  }

  const data = ensureSeededDemoTasks();
  const idx = data.tasks.findIndex((t) => t.id === task.id);
  if (idx === -1) throw new Error('Vazifa topilmadi.');
  data.tasks[idx] = { ...data.tasks[idx], ...patch };
  saveDemoData(data);
  broadcastDemoChange(task.companyId);
}

export async function restoreTask(task, actor) {
  if (actor?.role === 'xodim') {
    throw new Error('Ruxsat berilmagan.');
  }
  const now = new Date().toISOString();
  const patch = {
    status: 'todo',
    cancelReason: '',
    cancelledAt: '',
    cancelledBy: '',
    updatedAt: now,
  };

  if (isFirebaseConfigured) {
    await updateDoc(doc(db, 'tasks', task.id), patch);
    return;
  }

  const data = ensureSeededDemoTasks();
  const idx = data.tasks.findIndex((t) => t.id === task.id);
  if (idx === -1) throw new Error('Vazifa topilmadi.');
  data.tasks[idx] = { ...data.tasks[idx], ...patch };
  saveDemoData(data);
  broadcastDemoChange(task.companyId);
}

// Tayyor shablon to'plamini bitta tugma bilan tanlangan kompaniya doskasiga qo'shish.
export async function applyTemplateToCompany({ templateId, companyId, assigneeUid = '', createdBy = '' }) {
  const template = TASK_TEMPLATES.find((t) => t.id === templateId);
  if (!template) throw new Error('Shablon topilmadi.');
  if (!companyId) throw new Error('Kompaniya tanlanmagan.');

  const members = await listCompanyMembers(companyId);
  const employees = members.filter((m) => m.role === 'xodim');
  const pool = employees.length > 0 ? employees : members;
  const fixedMember = assigneeUid ? members.find((m) => m.uid === assigneeUid) : null;
  const now = new Date().toISOString();

  const items = template.tasks.map((tplTask, index) => {
    const levelMeta = LEVEL_MAP[tplTask.level] ?? LEVEL_MAP.medium;
    const picked = fixedMember || (pool.length > 0 ? pool[index % pool.length] : null);
    return {
      companyId,
      title: tplTask.title,
      description: tplTask.description,
      level: levelMeta.key,
      points: levelMeta.points,
      dueDate: addDaysIso(tplTask.dueOffsetDays ?? 2),
      assigneeUid: picked?.uid || '',
      assigneeName: picked?.name || '',
      status: 'todo',
      templateId: template.id,
      createdBy,
      createdAt: now,
      updatedAt: now,
    };
  });

  if (isFirebaseConfigured) {
    const batch = writeBatch(db);
    items.forEach((item) => {
      batch.set(doc(collection(db, 'tasks')), item);
    });
    await batch.commit();
    return { count: items.length, templateName: template.name };
  }

  const data = ensureSeededDemoTasks();
  items.forEach((item, index) => {
    data.tasks.push({
      ...item,
      id: `t-tpl-${Date.now().toString(36)}-${index}-${Math.random().toString(36).slice(2, 5)}`,
    });
  });
  saveDemoData(data);
  broadcastDemoChange(companyId);
  return { count: items.length, templateName: template.name };
}

export async function addDemoQuickTask(companyId, payload) {
  if (isFirebaseConfigured) {
    return addDoc(collection(db, 'tasks'), payload);
  }
  const data = ensureSeededDemoTasks();
  data.tasks.push({ id: `t-${Date.now().toString(36)}`, companyId, ...payload });
  saveDemoData(data);
  broadcastDemoChange(companyId);
  return null;
}
