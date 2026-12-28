// Muhammadsoli: vazifalar doskasi, ro'yxat va shablonlar mantig'i.
// Holatlar va ball points.js bilan bitta: new, work, check, back, done, cancelled.
import { assertCanAddTask } from './companyState.js';
import { STATUS_LABELS, acceptTask, columnOf, returnTask, rulePoints, submitTask, taskActions } from './points.js';
import { isManager } from './roles.js';
import { createMany, listDocs, logJournal, newId, subscribeCollection, transact } from './store.js';

export { STATUS_LABELS, columnOf };

// Doska ustunlari — asosiy sahifadagi 4 bosqich.
export const TASK_COLUMNS = [
  { key: 'new', label: 'Yangi', dot: 'var(--muted)' },
  { key: 'work', label: 'Ishda', dot: 'var(--accent)' },
  { key: 'check', label: 'Tekshiruvda', dot: 'var(--faint)' },
  { key: 'done', label: 'Qabul qilindi', dot: 'var(--ok)' },
];

// Daraja va ball qoidalari.
export const TASK_LEVELS = [
  { key: 'easy', rule: 'pr-easy', label: 'Oson', points: 5, badgeClass: 'bg-[var(--ok-soft)] text-[var(--ok)] border-[var(--ok)]' },
  { key: 'medium', rule: 'pr-mid', label: "O'rta", points: 10, badgeClass: 'bg-[var(--warn-soft)] text-[var(--warn)] border-[var(--warn)]' },
  { key: 'hard', rule: 'pr-hard', label: 'Qiyin', points: 20, badgeClass: 'bg-[var(--danger-soft)] text-[var(--danger)] border-[var(--danger)]' },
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
    accentClass: 'bg-[var(--accent-soft)] text-[var(--accent)] border border-[var(--accent)]',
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
    accentClass: 'bg-[var(--warn-soft)] text-[var(--warn)] border border-[var(--warn)]',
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
    accentClass: 'bg-[var(--ok-soft)] text-[var(--ok)] border border-[var(--ok)]',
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
  const status = STATUS_LABELS[raw.status] ? raw.status : 'new';
  return {
    ...raw,
    title: raw.title ?? 'Nomsiz vazifa',
    description: raw.description ?? '',
    level,
    points,
    status,
    dueDate: (raw.dueDate ?? '').slice(0, 10),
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
    if (statusFilter !== 'all' && columnOf(task) !== statusFilter) return false;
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

const OPEN = ['new', 'work', 'back'];

export const canEditTask = (user, task) => isManager(user) && OPEN.includes(task.status);
export const canCancelTask = (user, task) => isManager(user) && [...OPEN, 'check'].includes(task.status);

// Kartani `next` ustuniga o'tkazish mumkinmi.
// step: 'shift' (Yangi va Ishda orasida), 'submit', 'accept' yoki 'return'. submit va return izoh so'raydi.
export function canMoveTask(user, task, next) {
  const no = (reason) => ({ ok: false, reason });
  const own = task.assigneeUid === user.uid;
  const manager = isManager(user);
  if (!own && !manager) return no("Faqat o'zingizga biriktirilgan vazifani ko'chira olasiz.");
  if (task.status === 'cancelled') return no("Bekor qilingan vazifani ko'chirib bo'lmaydi.");
  if (task.status === 'done') return no("Qabul qilingan vazifa ko'chirilmaydi: uning balli yozilgan.");
  if (task.status === 'check') {
    if (!manager) return no('Vazifa tekshiruvda. Rahbar javobini kuting.');
    if (next === 'new') return no("Tekshiruvdagi vazifa \"Ishda\" ustuniga qaytariladi.");
    if (!taskActions(task, user).review) return no("O'z vazifangizni o'zingiz qabul qila olmaysiz.");
    return { ok: true, step: next === 'done' ? 'accept' : 'return' };
  }
  if (next === 'done') return no("Avval vazifa \"Tekshiruvda\" ustuniga o'tishi kerak.");
  if (next === 'check') {
    if (!own) return no('Vazifani faqat uni bajargan odam topshiradi.');
    return { ok: true, step: 'submit' };
  }
  return { ok: true, step: 'shift' };
}

export const canDragTask = (user, task) =>
  isManager(user)
    ? !['done', 'cancelled'].includes(task.status)
    : task.assigneeUid === user.uid && OPEN.includes(task.status);

async function shiftTask(task, status, user) {
  await transact('tasks', task.id, (current) => {
    if (!OPEN.includes(current.status)) throw new Error("Vazifa holati allaqachon o'zgargan.");
    return { patch: { status, updatedAt: new Date().toISOString() } };
  });
  await logJournal(user, 'task_move', `"${task.title}": ${STATUS_LABELS[status]}`, task.companyId);
}

export async function moveTask(task, next, user, note = '') {
  const check = canMoveTask(user, task, next);
  if (!check.ok) throw new Error(check.reason);
  if (check.step === 'accept') return acceptTask(task, user);
  if (check.step === 'return') return returnTask(task, note, user);
  if (check.step === 'submit') {
    if (!note.trim()) throw new Error('Nima qilganingizni izohda yozing.');
    if (task.status !== 'work') await shiftTask(task, 'work', user);
    return submitTask(task, { note }, user);
  }
  return shiftTask(task, next, user);
}

export function listCompanies() {
  return listDocs('companies');
}

export async function listCompanyMembers(companyId) {
  if (!companyId) return [];
  const members = await listDocs('users', (user) => user.companyId === companyId && !user.blocked);
  return members.sort((a, b) => (a.name || '').localeCompare(b.name || ''));
}

// Vazifalarni jonli kuzatadi va ijrochi ismini qo'shadi.
export function subscribeTasks(companyId, onTasks, onError) {
  if (!companyId) {
    onTasks([]);
    return () => {};
  }
  let tasks = null;
  let names = new Map();
  const emit = () => {
    if (!tasks) return;
    onTasks(tasks.map((task) => normalizeTask({ ...task, assigneeName: names.get(task.assigneeUid) ?? '' })));
  };
  const stops = [
    subscribeCollection('users', (list) => {
      names = new Map(list.map((user) => [user.uid, user.name]));
      emit();
    }),
    subscribeCollection('tasks', (list) => {
      tasks = list.filter((task) => task.companyId === companyId);
      emit();
    }, onError),
  ];
  return () => stops.forEach((stop) => stop());
}

// Muddat kunning oxirigacha: shu kuni topshirilgan ish kechikkan hisoblanmaydi.
const endOfDay = (day) => (day ? `${day}T23:59:59+05:00` : null);

// firestore.rules har vazifada ijrochini tekshiradi, bitta to'plamda esa so'rovlar soni cheklangan.
const BATCH = 10;

async function saveNewTasks(companyId, items, user, detail) {
  await assertCanAddTask(companyId);
  const rules = await listDocs('pointRules');
  const now = new Date().toISOString();
  const writes = items.map(({ title, description, dueDate, level, assigneeUid, ...extra }) => ({
    name: 'tasks',
    id: newId('tasks'),
    data: {
      ...extra,
      companyId,
      title,
      description,
      dueDate: endOfDay(dueDate),
      level,
      points: rulePoints(rules, LEVEL_MAP[level].rule),
      assigneeUid,
      status: 'new',
      createdBy: user.uid,
      createdAt: now,
      updatedAt: now,
    },
  }));
  for (let i = 0; i < writes.length; i += BATCH) await createMany(writes.slice(i, i + BATCH));
  await logJournal(user, 'task_new', detail, companyId);
  return { count: writes.length };
}

// "Hammaga" tanlansa har bir ishchiga alohida vazifa ochiladi.
export async function createTask({ companyId, title, description = '', dueDate = '', level = 'medium', assigneeUid, members = [] }, user) {
  const cleanTitle = title.trim();
  if (!cleanTitle) throw new Error('Vazifa nomini kiriting.');
  const everyone = assigneeUid === ALL_ASSIGNEES_VALUE;
  const targets = everyone ? workersOf(members).map((member) => member.uid) : [assigneeUid];
  const group = everyone ? { groupId: newId('tasks') } : {};
  return saveNewTasks(
    companyId,
    targets.map((uid) => ({ title: cleanTitle, description: description.trim(), dueDate, level, assigneeUid: uid, ...group })),
    user,
    `"${cleanTitle}" vazifasi ochildi`
  );
}

export function workersOf(members) {
  const workers = members.filter((member) => member.role !== 'direktor');
  return workers.length > 0 ? workers : members;
}

export async function updateTask(task, { title, description, dueDate, level, assigneeUid }, user) {
  const cleanTitle = title.trim();
  if (!cleanTitle) throw new Error("Vazifa nomi bo'sh bo'lishi mumkin emas.");
  const rules = await listDocs('pointRules');
  await transact('tasks', task.id, (current) => {
    if (!canEditTask(user, current)) throw new Error("Bu vazifani hozir tahrirlab bo'lmaydi.");
    return {
      patch: {
        title: cleanTitle,
        description: description.trim(),
        dueDate: endOfDay(dueDate),
        assigneeUid,
        // Daraja o'zgarmasa, vazifaning eski balli saqlanadi.
        ...(level === task.level ? {} : { level, points: rulePoints(rules, LEVEL_MAP[level].rule) }),
        updatedAt: new Date().toISOString(),
      },
    };
  });
}

async function setCancelled(task, user, allowed, patch) {
  await transact('tasks', task.id, (current) => {
    if (!isManager(user) || !allowed.includes(current.status)) throw new Error("Bu vazifada bu amalni bajarib bo'lmaydi.");
    return { patch: { ...patch, updatedAt: new Date().toISOString() } };
  });
}

export async function cancelTask(task, reason, user) {
  const cancelReason = reason.trim();
  if (!cancelReason) throw new Error('Bekor qilish sababini yozing.');
  await setCancelled(task, user, [...OPEN, 'check'], { status: 'cancelled', cancelReason, cancelledAt: new Date().toISOString(), cancelledBy: user.uid });
  await logJournal(user, 'task_cancel', `"${task.title}" bekor qilindi: ${cancelReason}`, task.companyId);
}

export async function restoreTask(task, user) {
  await setCancelled(task, user, ['cancelled'], { status: 'new', cancelReason: '', cancelledAt: '', cancelledBy: '' });
  await logJournal(user, 'task_restore', `"${task.title}" qayta tiklandi`, task.companyId);
}

// Shablondagi vazifalar. Doskada shu shablondan hali tugamagani bo'lsa, u ikkinchi marta qo'shilmaydi.
export async function applyTemplateToCompany({ templateId, companyId, assigneeUid = '' }, user) {
  const template = TASK_TEMPLATES.find((item) => item.id === templateId);
  if (!template) throw new Error('Shablon topilmadi.');
  const members = await listCompanyMembers(companyId);
  const pool = assigneeUid ? members.filter((member) => member.uid === assigneeUid) : workersOf(members);
  if (pool.length === 0) throw new Error("Kompaniyada vazifa beradigan odam yo'q.");
  const open = await listDocs(
    'tasks',
    (task) => task.companyId === companyId && task.templateId === templateId && !['done', 'cancelled'].includes(task.status)
  );
  const taken = new Set(open.map((task) => task.title));
  const fresh = template.tasks.filter((item) => !taken.has(item.title));
  if (fresh.length === 0) throw new Error(`"${template.name}" vazifalari doskada allaqachon bor.`);
  const { count } = await saveNewTasks(
    companyId,
    fresh.map(({ dueOffsetDays, ...item }, index) => ({ ...item, templateId, dueDate: addDaysIso(dueOffsetDays), assigneeUid: pool[index % pool.length].uid })),
    user,
    `"${template.name}" shablonidan vazifalar qo'shildi`
  );
  return { count, templateName: template.name };
}
