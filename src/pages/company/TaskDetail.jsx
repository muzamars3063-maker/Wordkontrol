// Azizbek — "Vazifa ichi va topshirish".
// Holat qoidasi: Rejada -> Jarayonda -> Bajarildi. "Bajarildi" ga o'tganda
// holat va ball bir vaqtda yoziladi (ball tarixiga ham).

import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../../lib/auth.jsx';
import { removeDocItem, updateDocItem, useCollection, logJournal } from '../../lib/store.js';
import {
  NEXT_ACTION,
  NEXT_STATUS,
  STATUS_LABELS,
  changeTaskStatus,
  isOverdue,
} from '../../lib/points.js';
import { Button, SelectField } from '../../components/ui.jsx';
import { formatDate, formatDateTime } from '../../lib/data.js';

const STATUS_STYLES = {
  todo: 'bg-[var(--panel-soft)] text-[var(--muted)]',
  doing: 'bg-[var(--accent-soft)] text-[var(--accent)]',
  done: 'bg-[var(--ok-soft)] text-[var(--ok)]',
};

export default function TaskDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const isDirector = user.role === 'direktor';
  const base = isDirector ? '/panel' : '/ish';

  const { items, loading } = useCollection('tasks', (item) => item.id === id);
  const { items: users } = useCollection('users', (item) => item.companyId === user.companyId);
  const { items: history } = useCollection('pointHistory', (item) => item.taskId === id);

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const task = items[0] ?? null;
  const people = useMemo(
    () => users.filter((item) => item.companyId === user.companyId && item.role !== 'admin'),
    [users, user.companyId]
  );
  const assignee = users.find((item) => item.uid === task?.assigneeUid);
  const earned = history.reduce((sum, entry) => sum + (Number(entry.points) || 0), 0);

  if (loading) return <p className="text-sm text-[var(--muted)]">Vazifa yuklanmoqda...</p>;

  if (!task || task.companyId !== user.companyId) {
    return (
      <div className="rounded-2xl border border-dashed border-[var(--border)] bg-[var(--panel)] p-8 text-center">
        <h1 className="text-xl font-extrabold">Vazifa topilmadi</h1>
        <p className="mt-1 text-sm text-[var(--muted)]">U o'chirilgan yoki boshqa kompaniyaga tegishli.</p>
        <Link
          to={`${base}/doska`}
          className="mt-4 inline-flex rounded-full bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-[var(--on-accent)]"
        >
          ← Doskaga qaytish
        </Link>
      </div>
    );
  }

  const next = NEXT_STATUS[task.status];
  const overdue = isOverdue(task);
  const canAct = isDirector || task.assigneeUid === user.uid;

  async function handleAdvance() {
    if (!next || busy) return;
    setBusy(true);
    setError('');
    setNotice('');
    try {
      if (next === 'done') {
        const total = await changeTaskStatus(task, 'done', user);
        setNotice(
          `Vazifa topshirildi. Holat va ball birga yozildi: ${total >= 0 ? '+' : ''}${total} ball.`
        );
      } else {
        await changeTaskStatus(task, next, user);
        setNotice(`Holat o'zgardi: ${STATUS_LABELS[next]}.`);
      }
    } catch (e) {
      setError(e.message || "Holatni o'zgartirib bo'lmadi.");
    } finally {
      setBusy(false);
    }
  }

  async function handleReassign(assigneeUid) {
    setError('');
    try {
      await updateDocItem('tasks', task.id, {
        assigneeUid,
        updatedAt: new Date().toISOString(),
      });
      await logJournal(user, 'task_assigned', `"${task.title}" boshqa xodimga biriktirildi`, task.companyId);
      setNotice("Mas'ul o'zgartirildi.");
    } catch (e) {
      setError(e.message || "O'zgartirib bo'lmadi.");
    }
  }

  async function handleReopen() {
    setBusy(true);
    setError('');
    try {
      await updateDocItem('tasks', task.id, {
        status: 'todo',
        completedAt: null,
        updatedAt: new Date().toISOString(),
      });
      await logJournal(user, 'task_reopen', `"${task.title}" qayta ochildi`, task.companyId);
      setNotice('Vazifa rejaga qaytarildi.');
    } catch (e) {
      setError(e.message || "Qayta ochib bo'lmadi.");
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete() {
    setError('');
    try {
      await removeDocItem('tasks', task.id);
      await logJournal(user, 'task_deleted', `"${task.title}" o'chirildi`, task.companyId);
      navigate(`${base}/doska`, { replace: true });
    } catch (e) {
      setError(e.message || "O'chirib bo'lmadi.");
    }
  }

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-5">
      <Link to={`${base}/doska`} className="text-sm text-[var(--muted)] hover:text-[var(--text)]">
        ← Vazifalar doskasi
      </Link>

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

      <section className="rounded-2xl border border-[var(--border)] bg-[var(--panel)] p-6 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <h1 className="text-2xl font-extrabold tracking-tight">{task.title}</h1>
          <span
            className={`rounded-full px-3 py-1 text-xs font-semibold ${STATUS_STYLES[task.status]}`}
          >
            {STATUS_LABELS[task.status]}
          </span>
        </div>
        {task.description ? (
          <p className="mt-3 text-sm leading-relaxed text-[var(--muted)]">{task.description}</p>
        ) : null}

        <dl className="mt-5 grid gap-4 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-xs uppercase tracking-wide text-[var(--muted)]">Mas'ul</dt>
            <dd className="mt-0.5 font-semibold">{assignee?.name ?? "—"}</dd>
          </div>
          <div>
            <dt className="text-xs uppercase tracking-wide text-[var(--muted)]">Ball</dt>
            <dd className="mt-0.5 font-semibold">{task.points ?? 0} ball</dd>
          </div>
          <div>
            <dt className="text-xs uppercase tracking-wide text-[var(--muted)]">Muddat</dt>
            <dd className={`mt-0.5 font-semibold ${overdue ? 'text-[var(--danger)]' : ''}`}>
              {task.dueDate ? formatDate(task.dueDate) : 'Belgilanmagan'}
              {overdue ? " · muddat o'tgan" : ''}
            </dd>
          </div>
          <div>
            <dt className="text-xs uppercase tracking-wide text-[var(--muted)]">Yaratilgan</dt>
            <dd className="mt-0.5 font-semibold">{formatDateTime(task.createdAt)}</dd>
          </div>
          {task.completedAt ? (
            <div>
              <dt className="text-xs uppercase tracking-wide text-[var(--muted)]">Bajarilgan</dt>
              <dd className="mt-0.5 font-semibold text-[var(--ok)]">{formatDateTime(task.completedAt)}</dd>
            </div>
          ) : null}
          {task.status === 'done' ? (
            <div>
              <dt className="text-xs uppercase tracking-wide text-[var(--muted)]">Yozilgan ball</dt>
              <dd className="mt-0.5 font-semibold">
                {earned >= 0 ? '+' : ''}
                {earned} ball
              </dd>
            </div>
          ) : null}
        </dl>

        <div className="mt-6 rounded-xl bg-[var(--panel-soft)] p-4 text-xs leading-relaxed text-[var(--muted)]">
          <p className="font-semibold text-[var(--text)]">Holat qoidasi</p>
          <p className="mt-1">
            Rejada → Jarayonda → Bajarildi. Qadamni sakrab o'tib bo'lmaydi. &quot;Topshirish&quot;
            bosilganda holat va ball birga yoziladi: bazaviy {task.points ?? 0} ball
            {task.dueDate ? " + muddat bonusi yoki jarimasi" : ''}.
          </p>
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-2">
          {next && canAct ? (
            <Button onClick={handleAdvance} disabled={busy}>
              {NEXT_ACTION[task.status]} →
            </Button>
          ) : null}
          {next && !canAct ? (
            <p className="text-sm text-[var(--muted)]">
              Bu vazifa boshqa xodimga biriktirilgan. Holatni faqat mas'ul yoki direktor o'zgartiradi.
            </p>
          ) : null}
          {isDirector && task.status === 'done' ? (
            <Button variant="outline" onClick={handleReopen} disabled={busy}>
              Rejaga qaytarish
            </Button>
          ) : null}
          {isDirector ? (
            <Button variant="ghost" onClick={handleDelete} className="ml-auto !text-[var(--danger)]">
              Vazifani o'chirish
            </Button>
          ) : null}
        </div>

        {isDirector ? (
          <div className="mt-5 max-w-xs">
            <SelectField
              id="reassign"
              label="Mas'ulni almashtirish"
              value={task.assigneeUid}
              onChange={(event) => handleReassign(event.target.value)}
              options={people.map((item) => ({ value: item.uid, label: item.name }))}
            />
          </div>
        ) : null}
      </section>

      {history.length > 0 ? (
        <section className="rounded-2xl border border-[var(--border)] bg-[var(--panel)] p-5 shadow-sm">
          <h2 className="text-base font-bold">Ball tarixi</h2>
          <ul className="mt-3 flex flex-col divide-y divide-[var(--border)] text-sm">
            {history.map((entry) => (
              <li key={entry.id} className="flex items-center justify-between gap-3 py-2">
                <div>
                  <p className="font-medium">{entry.reason}</p>
                  <p className="text-xs text-[var(--muted)]">{formatDateTime(entry.createdAt)}</p>
                </div>
                <span
                  className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-bold ${
                    entry.points >= 0
                      ? 'bg-[var(--ok-soft)] text-[var(--ok)]'
                      : 'bg-[var(--danger-soft)] text-[var(--danger)]'
                  }`}
                >
                  {entry.points >= 0 ? '+' : ''}
                  {entry.points}
                </span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
