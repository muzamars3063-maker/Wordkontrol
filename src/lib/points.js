// Holat qoidasi va ball hisoblash yordamchilari.

import { addDocItem, listDocs, logJournal, updateDocItem } from './store.js';

export const STATUS_LABELS = { todo: 'Rejada', doing: 'Jarayonda', done: 'Bajarildi' };

// Holat qoidasi: Rejada -> Jarayonda -> Bajarildi. Sakrab o'tib bo'lmaydi.
export const NEXT_STATUS = { todo: 'doing', doing: 'done' };
export const NEXT_ACTION = { todo: 'Boshlash', doing: 'Topshirish' };

export const STATUS_ORDER = ['todo', 'doing', 'done'];

export function isOverdue(task, now = Date.now()) {
  if (!task?.dueDate || task.status === 'done') return false;
  const due = new Date(task.dueDate).getTime();
  return Number.isFinite(due) && due < now;
}

function findRule(rules, id, fallback) {
  const rule = rules.find((item) => item.id === id);
  return rule ? Number(rule.points) || 0 : fallback;
}

// Vazifa holatini o'zgartirish. "Bajarildi" ga o'tganda ball birdaniga
// (baza + muddat bonusi/jarimasi) ball tarixiga yoziladi.
export async function changeTaskStatus(task, nextStatus, actor) {
  const now = new Date().toISOString();

  if (nextStatus === 'done') {
    const rules = await listDocs('pointRules');
    const onTimeBonus = findRule(rules, 'pr-ontime', 5);
    const latePenalty = findRule(rules, 'pr-late', -3);
    const base = Number(task.points) || 0;
    const overdue = task.dueDate && now > task.dueDate;
    const bonus = task.dueDate ? (overdue ? latePenalty : onTimeBonus) : 0;
    const total = base + bonus;

    await updateDocItem('tasks', task.id, {
      status: 'done',
      completedAt: now,
      updatedAt: now,
    });
    await addDocItem('pointHistory', {
      companyId: task.companyId,
      uid: task.assigneeUid,
      points: total,
      basePoints: base,
      bonus,
      reason: `Vazifa bajarildi: ${task.title}`,
      taskId: task.id,
      createdAt: now,
    });
    await logJournal(actor, 'task_done', `"${task.title}" bajarildi (${total >= 0 ? '+' : ''}${total} ball)`, task.companyId);
    return total;
  }

  await updateDocItem('tasks', task.id, { status: nextStatus, updatedAt: now });
  await logJournal(actor, 'task_status', `"${task.title}" holati: ${STATUS_LABELS[nextStatus]}`, task.companyId);
  return 0;
}

// O'zaro rahmat: qabul qiluvchiga bonus ball yoziladi.
export async function sendThanks(fromUser, toUid, message, companyId) {
  const now = new Date().toISOString();
  const rules = await listDocs('pointRules');
  const bonus = findRule(rules, 'pr-thanks', 2);

  await addDocItem('thanks', {
    companyId,
    fromUid: fromUser.uid,
    toUid,
    message,
    createdAt: now,
  });
  if (bonus !== 0) {
    await addDocItem('pointHistory', {
      companyId,
      uid: toUid,
      points: bonus,
      basePoints: 0,
      bonus,
      reason: 'Rahmat uchun bonus',
      createdAt: now,
    });
  }
  await logJournal(fromUser, 'thanks', "Jamoaga rahmat aytdi", companyId);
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
    .map((row, index) => ({ ...row, place: index + 1 }));
}
