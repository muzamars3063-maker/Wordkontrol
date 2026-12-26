// Muhammadsoli — "Vazifalar doskasi".
// Kartani sudrab holatni o'zgartirish, yangi vazifa qo'shish (direktor),
// jonli yangilanish (ma'lumot o'zgarsa doska o'zi yangilanadi).

import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../lib/auth.jsx';
import { addDocItem, logJournal, removeDocItem, updateDocItem, useCollection } from '../../lib/store.js';
import {
  NEXT_ACTION,
  NEXT_STATUS,
  STATUS_LABELS,
  STATUS_ORDER,
  changeTaskStatus,
  isOverdue,
} from '../../lib/points.js';
import { Button, Field, SelectField } from '../../components/ui.jsx';
import { formatDate } from '../../lib/data.js';

const COLUMN_HINTS = {
  todo: 'Hali boshlanmagan',
  doing: 'Hozir bajarilmoqda',
  done: 'Tugallangan ishlar',
};

function defaultDueDate() {
  return new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
}

// Holat qoidasi: oldinga faqat bitta qadam. Direktor vazifani orqaga qaytara oladi.
export function canMoveTask(task, nextStatus, isDirector) {
  if (!nextStatus || nextStatus === task.status) return { ok: false, silent: true };
  if (nextStatus === NEXT_STATUS[task.status]) return { ok: true };
  if (isDirector && nextStatus === 'todo') return { ok: true };
  return {
    ok: false,
    message: "Holatni sakrab o'zgartirib bo'lmaydi: Rejada → Jarayonda → Bajarildi.",
  };
}

export default function TaskBoard() {
  const { user } = useAuth();
  const isDirector = user.role === 'direktor';
  const base = isDirector ? '/panel' : '/ish';

  const { items: tasks, loading } = useCollection('tasks', (item) => item.companyId === user.companyId);
  const { items: users } = useCollection('users', (item) => item.companyId === user.companyId);
  const { items: templates } = useCollection('templates');

  const [draggingId, setDraggingId] = useState(null);
  const [overColumn, setOverColumn] = useState(null);
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState('');
  const [assigneeUid, setAssigneeUid] = useState('');
  const [points, setPoints] = useState('10');
  const [dueDate, setDueDate] = useState(defaultDueDate());

  const people = useMemo(
    () => users.filter((item) => item.companyId === user.companyId && item.role !== 'admin'),
    [users, user.companyId]
  );
  const usersById = useMemo(() => {
    const map = new Map();
    users.forEach((item) => map.set(item.uid, item));
    return map;
  }, [users]);

  const grouped = useMemo(() => {
    const groups = { todo: [], doing: [], done: [] };
    tasks.forEach((task) => {
      (groups[task.status] ?? groups.todo).push(task);
    });
    return groups;
  }, [tasks]);

  async function moveTask(task, nextStatus) {
    if (busyId) return;
    const check = canMoveTask(task, nextStatus, isDirector);
    if (!check.ok) {
      if (check.message) setError(check.message);
      return;
    }
    setBusyId(task.id);
    setError('');
    setNotice('');
    try {
      if (nextStatus === 'done') {
        const total = await changeTaskStatus(task, 'done', user);
        setNotice(`"${task.title}" topshirildi. Ball tarixiga ${total >= 0 ? '+' : ''}${total} ball yozildi.`);
      } else if (task.status === 'done') {
        // Direktor tugallangan vazifani qayta ochadi (ball o'chirilmaydi)
        await updateDocItem('tasks', task.id, {
          status: 'todo',
          completedAt: null,
          updatedAt: new Date().toISOString(),
        });
        await logJournal(user, 'task_reopen', `"${task.title}" qayta ochildi`, task.companyId);
        setNotice(`"${task.title}" rejaga qaytarildi.`);
      } else {
        await changeTaskStatus(task, nextStatus, user);
        setNotice(`"${task.title}" holati: ${STATUS_LABELS[nextStatus]}.`);
      }
    } catch (e) {
      setError(e.message || "Holatni o'zgartirib bo'lmadi.");
    } finally {
      setBusyId(null);
    }
  }

  async function handleDrop(event, column) {
    event.preventDefault();
    const taskId = event.dataTransfer.getData('text/plain') || draggingId;
    setDraggingId(null);
    setOverColumn(null);
    if (!taskId) return;
    const task = tasks.find((item) => item.id === taskId);
    if (task) await moveTask(task, column);
  }

  async function handleCreate(event) {
    event.preventDefault();
    if (!isDirector) return;
    if (!title.trim()) {
      setError('Vazifa nomini yozing.');
      return;
    }
    const target = assigneeUid || people[0]?.uid;
    if (!target) {
      setError("Avval xodim qo'shing.");
      return;
    }
    setError('');
    try {
      const created = await addDocItem('tasks', {
        companyId: user.companyId,
        title: title.trim(),
        description: '',
        assigneeUid: target,
        status: 'todo',
        points: Math.max(0, Number(points) || 0),
        dueDate: dueDate ? new Date(`${dueDate}T18:00:00`).toISOString() : null,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        completedAt: null,
      });
      await logJournal(user, 'task_created', `Yangi vazifa: "${created.title}"`, user.companyId);
      setTitle('');
      setPoints('10');
      setDueDate(defaultDueDate());
      setShowForm(false);
      setNotice("Vazifa qo'shildi.");
    } catch (e) {
      setError(e.message || "Vazifa qo'shilmadi.");
    }
  }

  async function handleDelete(task) {
    setError('');
    try {
      await removeDocItem('tasks', task.id);
      await logJournal(user, 'task_deleted', `"${task.title}" o'chirildi`, task.companyId);
    } catch (e) {
      setError(e.message || "O'chirib bo'lmadi.");
    }
  }

  function handleTemplate(event) {
    const template = templates.find((item) => item.id === event.target.value);
    if (!template) return;
    setTitle(template.title);
    setPoints(String(template.points ?? 10));
  }

  if (loading) return <p className="text-sm text-[var(--muted)]">Doska yuklanmoqda...</p>;

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Vazifalar doskasi</h1>
          <p className="mt-1 text-sm text-[var(--muted)]">
            Kartani sudrab yoki tugma bilan holatni o'zgartiring. Doska jonli yangilanadi.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="rounded-full bg-[var(--panel-soft)] px-3 py-1 text-xs text-[var(--muted)]">
            Jami {tasks.length} ta vazifa
          </span>
          {isDirector ? (
            <Button onClick={() => setShowForm((value) => !value)}>
              {showForm ? 'Bekor qilish' : '+ Vazifa'}
            </Button>
          ) : null}
        </div>
      </div>

      {error ? (
        <p className="rounded-xl bg-[var(--danger-soft)] px-4 py-3 text-sm text-[var(--danger)]" role="alert">
          {error}
        </p>
      ) : null}
      {notice ? (
        <p className="rounded-xl bg-[var(--accent-soft)] px-4 py-3 text-sm text-[var(--accent)]" role="status">
          {notice}
        </p>
      ) : null}

      {isDirector && showForm ? (
        <form
          onSubmit={handleCreate}
          className="grid gap-3 rounded-2xl border border-[var(--border)] bg-[var(--panel)] p-5 shadow-sm sm:grid-cols-2 lg:grid-cols-4"
        >
          <div className="sm:col-span-2 lg:col-span-4">
            <SelectField
              id="template"
              label="Shablondan tanlash (ixtiyoriy)"
              options={[
                { value: '', label: "Shablonsiz" },
                ...templates.map((item) => ({
                  value: item.id,
                  label: `${item.title} (${item.points} ball)`,
                })),
              ]}
              defaultValue=""
              onChange={handleTemplate}
            />
          </div>
          <div className="sm:col-span-2">
            <Field
              id="task-title"
              label="Vazifa nomi"
              placeholder="Masalan: Haftalik hisobot"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
            />
          </div>
          <SelectField
            id="task-assignee"
            label="Kimga"
            value={assigneeUid || people[0]?.uid || ''}
            onChange={(event) => setAssigneeUid(event.target.value)}
            options={people.map((item) => ({ value: item.uid, label: item.name }))}
          />
          <Field
            id="task-points"
            label="Ball"
            type="number"
            min="0"
            step="1"
            value={points}
            onChange={(event) => setPoints(event.target.value)}
          />
          <Field
            id="task-due"
            label="Muddat"
            type="date"
            value={dueDate}
            onChange={(event) => setDueDate(event.target.value)}
          />
          <div className="flex items-end sm:col-span-2 lg:col-span-4">
            <Button type="submit">Doskaga qo'shish</Button>
          </div>
        </form>
      ) : null}

      <div className="grid gap-4 lg:grid-cols-3">
        {STATUS_ORDER.map((status) => (
          <section
            key={status}
            onDragOver={(event) => {
              event.preventDefault();
              setOverColumn(status);
            }}
            onDragLeave={() => setOverColumn((value) => (value === status ? null : value))}
            onDrop={(event) => handleDrop(event, status)}
            className={`flex min-h-[220px] flex-col gap-3 rounded-2xl border p-4 transition ${
              overColumn === status
                ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                : 'border-[var(--border)] bg-[var(--panel-soft)]'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-bold">{STATUS_LABELS[status]}</h2>
              <span className="rounded-full bg-[var(--panel)] px-2 py-0.5 text-xs font-semibold text-[var(--muted)]">
                {grouped[status].length}
              </span>
            </div>
            <p className="text-xs text-[var(--muted)]">{COLUMN_HINTS[status]}</p>

            {grouped[status].length === 0 ? (
              <p className="rounded-xl border border-dashed border-[var(--border)] p-4 text-center text-xs text-[var(--muted)]">
                Bu yerda hozircha vazifa yo'q
              </p>
            ) : null}

            {grouped[status].map((task) => {
              const assignee = usersById.get(task.assigneeUid);
              const next = NEXT_STATUS[task.status];
              const overdue = isOverdue(task);
              return (
                <article
                  key={task.id}
                  draggable={!busyId}
                  onDragStart={(event) => {
                    event.dataTransfer.setData('text/plain', task.id);
                    event.dataTransfer.effectAllowed = 'move';
                    setDraggingId(task.id);
                  }}
                  onDragEnd={() => {
                    setDraggingId(null);
                    setOverColumn(null);
                  }}
                  className={`cursor-grab rounded-xl border bg-[var(--panel)] p-3 shadow-sm transition active:cursor-grabbing ${
                    draggingId === task.id ? 'opacity-50' : ''
                  } ${overdue ? 'border-[var(--danger)]' : 'border-[var(--border)]'}`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <Link
                      to={`${base}/vazifa/${task.id}`}
                      className="text-sm font-semibold leading-snug hover:text-[var(--accent)]"
                    >
                      {task.title}
                    </Link>
                    <span className="shrink-0 rounded-full bg-[var(--accent-soft)] px-2 py-0.5 text-[11px] font-bold text-[var(--accent)]">
                      {task.points ?? 0} ball
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs text-[var(--muted)]">
                    {assignee?.name ?? 'Mas\'ul yo\'q'}
                    {task.dueDate ? ` · ${formatDate(task.dueDate)}` : ''}
                  </p>
                  {overdue ? (
                    <p className="mt-1 text-[11px] font-semibold text-[var(--danger)]">Muddat o'tgan</p>
                  ) : null}

                  <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                    {next ? (
                      <button
                        type="button"
                        disabled={Boolean(busyId)}
                        onClick={() => moveTask(task, next)}
                        className="rounded-full bg-[var(--accent)] px-2.5 py-1 text-[11px] font-semibold text-[var(--on-accent)] transition hover:bg-[var(--accent-strong)] disabled:opacity-50"
                      >
                        {NEXT_ACTION[task.status]} →
                      </button>
                    ) : null}
                    {isDirector && status !== 'todo' ? (
                      <button
                        type="button"
                        disabled={Boolean(busyId)}
                        onClick={() => moveTask(task, 'todo')}
                        className="rounded-full border border-[var(--border)] px-2.5 py-1 text-[11px] font-semibold text-[var(--muted)] transition hover:border-[var(--accent)] hover:text-[var(--accent)] disabled:opacity-50"
                      >
                        ← Qayta ochish
                      </button>
                    ) : null}
                    {isDirector ? (
                      <button
                        type="button"
                        onClick={() => handleDelete(task)}
                        className="ml-auto rounded-full px-2 py-1 text-[11px] text-[var(--muted)] transition hover:text-[var(--danger)]"
                      >
                        O'chirish
                      </button>
                    ) : null}
                  </div>
                </article>
              );
            })}
          </section>
        ))}
      </div>
    </div>
  );
}
