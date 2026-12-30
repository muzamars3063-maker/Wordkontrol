// Vazifa holati qoidasi va ball hisoblash.
// Yo'l: Yangi -> Ishda -> Tekshiruvda -> Qabul qilindi. Rahbar sababini yozib qaytarishi mumkin.

import { createMany, listDocs, logJournal, newId, transact } from './store.js';
import { isManager } from './roles.js';

export const STATUS_LABELS = {
  new: 'Yangi',
  work: 'Ishda',
  check: 'Tekshiruvda',
  done: 'Qabul qilindi',
  back: 'Qaytarildi',
  cancelled: 'Bekor qilindi',
};

export const STATUS_STYLES = {
  new: 'bg-[var(--panel-soft)] text-[var(--muted)]',
  work: 'bg-[var(--accent-soft)] text-[var(--accent)]',
  check: 'bg-[var(--warn-soft)] text-[var(--warn)]',
  done: 'bg-[var(--ok-soft)] text-[var(--ok)]',
  back: 'bg-[var(--danger-soft)] text-[var(--danger)]',
  cancelled: 'bg-[var(--panel-soft)] text-[var(--faint)]',
};

// Badge ranglari
export const STATUS_TONES = { new: 'neutral', work: 'accent', check: 'neutral', done: 'ok', back: 'danger', cancelled: 'neutral' };

export const STATUS_BARS = {
  new: 'bg-[var(--muted)]',
  work: 'bg-[var(--accent)]',
  check: 'bg-[var(--warn)]',
  done: 'bg-[var(--ok)]',
  back: 'bg-[var(--danger)]',
};

export const ALL_STATUSES = ['new', 'work', 'check', 'back', 'done'];
// Doska ustunlari. Qaytarilgan vazifa "Ishda" ustunida qizil belgi bilan turadi.
export const BOARD_COLUMNS = ['new', 'work', 'check', 'done'];

export function columnOf(task) {
  return task.status === 'back' ? 'work' : task.status;
}

export function countByStatus(tasks) {
  const counts = { new: 0, work: 0, check: 0, done: 0, back: 0 };
  tasks.forEach((task) => {
    if (counts[task.status] !== undefined) counts[task.status] += 1;
  });
  return counts;
}

// Ball qoidalari: bazada bo'lmasa shu qiymatlar ishlatiladi. Admin "Ball qoidalari" da o'zgartiradi.
export const DEFAULT_RULES = [
  { id: 'pr-easy', label: 'Oson vazifa', points: 5 },
  { id: 'pr-mid', label: "O'rta vazifa", points: 10 },
  { id: 'pr-hard', label: 'Qiyin vazifa', points: 20 },
  { id: 'pr-ontime', label: 'Vaqtida topshirgani uchun', points: 2 },
  { id: 'pr-late', label: 'Kechikkani uchun', points: -3 },
  { id: 'pr-thanks', label: 'Rahmat uchun', points: 2 },
];
export const LEVEL_IDS = ['pr-easy', 'pr-mid', 'pr-hard'];

export function mergeRules(saved) {
  return DEFAULT_RULES.map((rule) => {
    const found = saved.find((item) => item.id === rule.id);
    const points = Number(found?.points);
    return { ...rule, points: found && Number.isFinite(points) ? points : rule.points };
  });
}

export function rulePoints(rules, id) {
  return mergeRules(rules).find((rule) => rule.id === id)?.points ?? 0;
}

export function isOverdue(task, now = Date.now()) {
  if (!task?.dueDate || task.status === 'done' || task.status === 'cancelled') return false;
  // Topshirilgan bo'lsa, topshirilgan vaqt hisobga olinadi: tekshiruv cho'zilsa xodim aybdor emas.
  const moment = task.status === 'check' && task.submittedAt ? Date.parse(task.submittedAt) : now;
  const due = new Date(task.dueDate).getTime();
  return Number.isFinite(due) && due < moment;
}

// Foydalanuvchi shu vazifa bilan hozir nima qila oladi. firestore.rules ham shuni tekshiradi.
export function taskActions(task, user) {
  const own = task.assigneeUid === user.uid;
  return {
    start: own && (task.status === 'new' || task.status === 'back'),
    submit: own && task.status === 'work',
    // Rahbar o'z ishini o'zi qabul qila olmaydi, direktor qila oladi.
    review: task.status === 'check' && isManager(user) && (!own || user.role === 'direktor'),
  };
}

const CHANGED = 'Vazifa holati allaqachon o\'zgargan. Sahifani yangilang.';

function assertCan(current, user, action, message) {
  if (!taskActions(current, user)[action]) throw new Error(message ?? CHANGED);
}

export async function startTask(task, user) {
  const now = new Date().toISOString();
  await transact('tasks', task.id, (current) => {
    assertCan(current, user, 'start');
    return { patch: { status: 'work', updatedAt: now } };
  });
  await logJournal(user, 'task_start', `"${task.title}" ishi boshlandi`, task.companyId);
}

function cleanLink(link) {
  const value = String(link ?? '').trim();
  if (!value) return '';
  try {
    const url = new URL(value);
    if (url.protocol === 'https:' || url.protocol === 'http:') return url.href;
  } catch {
    // pastda bitta xabar beriladi
  }
  throw new Error("Havola https:// bilan boshlanishi kerak.");
}

export async function submitTask(task, { note, link }, user) {
  const submitNote = String(note ?? '').trim();
  if (!submitNote) throw new Error('Nima qilganingizni izohda yozing.');
  const submitLink = cleanLink(link);
  const now = new Date().toISOString();
  await transact('tasks', task.id, (current) => {
    assertCan(current, user, 'submit');
    return { patch: { status: 'check', submitNote, submitLink, submittedAt: now, updatedAt: now } };
  });
  await logJournal(user, 'task_submit', `"${task.title}" topshirildi`, task.companyId);
}

export async function returnTask(task, reason, user) {
  const backReason = String(reason ?? '').trim();
  if (backReason.length < 3) throw new Error('Qaytarish sababini yozing.');
  const now = new Date().toISOString();
  await transact('tasks', task.id, (current) => {
    assertCan(current, user, 'review');
    return { patch: { status: 'back', backReason, updatedAt: now } };
  });
  await logJournal(user, 'task_back', `"${task.title}" qaytarildi: ${backReason}`, task.companyId);
}

// Holat va ball bitta amalda yoziladi. Ball hujjatining ID si vazifadan olinadi,
// shuning uchun ikki marta bosilsa ham ball bir marta yoziladi.
export async function acceptTask(task, user) {
  const rules = await listDocs('pointRules');
  const now = new Date().toISOString();
  let total = 0;
  await transact('tasks', task.id, (current) => {
    assertCan(current, user, 'review');
    const base = Number(current.points) || 0;
    const late = isOverdue(current);
    const bonus = current.dueDate ? rulePoints(rules, late ? 'pr-late' : 'pr-ontime') : 0;
    total = base + bonus;
    return {
      patch: { status: 'done', completedAt: now, updatedAt: now },
      creates: [
        {
          name: 'pointHistory',
          id: `task-${task.id}`,
          data: {
            companyId: current.companyId,
            uid: current.assigneeUid,
            points: total,
            basePoints: base,
            bonus,
            reason: `Vazifa qabul qilindi: ${current.title}`,
            taskId: task.id,
            createdAt: now,
          },
        },
      ],
    };
  });
  await logJournal(user, 'task_done', `"${task.title}" qabul qilindi (${formatPoints(total)} ball)`, task.companyId);
  return total;
}

export function formatPoints(value) {
  return `${value >= 0 ? '+' : ''}${value}`;
}

// O'zaro rahmat: xabar va bonus ball bitta amalda yoziladi.
export async function sendThanks(fromUser, toUid, message, companyId) {
  if (fromUser.uid === toUid) throw new Error("O'zingizga rahmat ayta olmaysiz.");
  const now = new Date().toISOString();
  // Ikki kishi bir-biriga ketma-ket rahmat aytib ball yig'masin.
  const today = new Date().toDateString();
  const already = await listDocs(
    'thanks',
    (item) => item.fromUid === fromUser.uid && item.toUid === toUid && new Date(item.createdAt).toDateString() === today
  );
  if (already.length) throw new Error('Bu odamga bugun rahmat aytgansiz. Ertaga yana ayta olasiz.');
  const bonus = rulePoints(await listDocs('pointRules'), 'pr-thanks');
  const id = newId('thanks');

  const writes = [
    { name: 'thanks', id, data: { companyId, fromUid: fromUser.uid, toUid, message, createdAt: now } },
  ];
  if (bonus !== 0) {
    writes.push({
      name: 'pointHistory',
      id: `thanks-${id}`,
      data: {
        companyId,
        uid: toUid,
        points: bonus,
        basePoints: 0,
        bonus,
        reason: 'Rahmat uchun ball',
        thanksId: id,
        createdAt: now,
      },
    });
  }
  await createMany(writes);
  await logJournal(fromUser, 'thanks', 'Hamkasbiga rahmat aytdi', companyId);
}

// Kompaniya a'zolari bo'yicha ball yig'indisi va o'rinlar.
export function buildLeaderboard(users, history) {
  const totals = new Map();
  history.forEach((item) => {
    totals.set(item.uid, (totals.get(item.uid) ?? 0) + (Number(item.points) || 0));
  });

  return users
    .map((user) => ({
      uid: user.uid,
      name: user.name,
      role: user.role,
      points: totals.get(user.uid) ?? 0,
    }))
    .sort((a, b) => b.points - a.points || a.name.localeCompare(b.name))
    // Ball teng bo'lsa, o'rin ham teng.
    .map((row, index, rows) => ({ ...row, place: rows.findIndex((item) => item.points === row.points) + 1 }));
}
