// Azizbek: Vazifa ichi va topshirish. Xodim izoh va havola bilan topshiradi, rahbar tasdiqlaydi yoki qaytaradi.
import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { approveTask, rejectTask, workStatus } from '../../components/tasks/TaskSheet.jsx';
import { Badge, Button, Card, EmptyState, Field, buttonClass } from '../../components/ui.jsx';
import { useAuth } from '../../lib/auth.jsx';
import { formatDateTime } from '../../lib/data.js';
import { STATUS_TONES, formatPoints, isOverdue, startTask, submitTask, taskActions } from '../../lib/points.js';
import { isManager } from '../../lib/roles.js';
import { useCollection } from '../../lib/store.js';
import { formatDueDate, normalizeTask } from '../../lib/tasks.js';

export default function TaskDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const home = isManager(user) ? '/panel/doska' : user.role === 'mehmon' ? '/ish' : '/ish/doska';
  const allowed = (item) => item.companyId === user.companyId && (user.role !== 'mehmon' || item.assigneeUid === user.uid);
  const { items, loading } = useCollection('tasks', allowed);
  const { items: users } = useCollection('users', (item) => item.companyId === user.companyId);
  const { items: history } = useCollection('pointHistory', (item) => item.companyId === user.companyId);
  const [note, setNote] = useState('');
  const [link, setLink] = useState('');
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState(null);
  const found = items.find((item) => item.id === id);

  if (loading) return <p>Yuklanmoqda…</p>;
  if (!found) {
    return (
      <Card>
        <EmptyState
          title="Vazifa topilmadi"
          text="U o'chirilgan yoki sizga tegishli emas."
          action={
            <Link to={home} className={buttonClass('outline')}>
              Vazifalarga qaytish
            </Link>
          }
        />
      </Card>
    );
  }

  const task = normalizeTask(found);
  const can = taskActions(task, user);
  const canFinish = can.start || can.submit;
  const late = isOverdue(task);
  const points = history.find((item) => item.taskId === id);
  const facts = [
    ['Kimga', users.find((item) => item.uid === task.assigneeUid)?.name ?? 'Jamoadan ketgan'],
    ['Muddat', `${formatDueDate(task.dueDate)}${late ? ', kechikdi' : ''}`, late],
    ['Ball', task.points],
    ['Berilgan', formatDateTime(task.createdAt)],
    task.submittedAt ? ['Topshirilgan', formatDateTime(task.submittedAt)] : null,
    task.completedAt ? ['Qabul qilingan', formatDateTime(task.completedAt)] : null,
  ].filter(Boolean);

  async function run(action, done) {
    if (busy) return;
    setBusy(true);
    setMessage(null);
    try {
      const result = await action();
      setMessage({ text: done(result) });
    } catch (problem) {
      setMessage({ bad: true, text: problem?.message || "Saqlanmadi. Qayta urinib ko'ring." });
    } finally {
      setBusy(false);
    }
  }
  function finish(event) {
    event.preventDefault();
    run(async () => {
      if (can.start) await startTask(task, user);
      await submitTask(task, { note: note.trim() || 'Ish tugadi', link }, user);
      setNote('');
      setLink('');
    }, () => 'Ish tugadi, tasdiqlashga yuborildi.');
  }
  function reject(event) {
    event.preventDefault();
    run(async () => {
      await rejectTask(task, user, reason);
      setReason('');
    }, () => 'Vazifa xodimga qaytarildi.');
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Link to={home} className="inline-flex items-center gap-2 text-sm text-[var(--muted)] transition hover:text-[var(--text)]">
        <ArrowLeft size={16} aria-hidden="true" /> Vazifalar
      </Link>
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="min-w-0 break-words text-3xl font-bold tracking-tight">{task.title}</h1>
        <Badge tone={STATUS_TONES[task.status]}>{workStatus(task)}</Badge>
      </div>
      {message ? (
        <p
          role={message.bad ? 'alert' : 'status'}
          className={`rounded-xl px-4 py-3 text-sm ${message.bad ? 'bg-[var(--danger-soft)] text-[var(--danger)]' : 'bg-[var(--ok-soft)] text-[var(--ok)]'}`}
        >
          {message.text}
        </p>
      ) : null}
      {task.status === 'back' || task.status === 'cancelled' ? (
        <p className="break-words rounded-xl bg-[var(--danger-soft)] px-4 py-3 text-sm text-[var(--danger)]">
          {task.status === 'back' ? `Tasdiqlanmadi: ${task.backReason}` : `Bekor qilingan: ${task.cancelReason}`}
        </p>
      ) : null}

      <Card>
        {task.description ? <p className="mb-5 whitespace-pre-line break-words leading-relaxed">{task.description}</p> : null}
        <dl className="grid grid-cols-2 gap-4 text-sm sm:grid-cols-3">
          {facts.map(([name, value, bad]) => (
            <div key={name}>
              <dt className="text-[var(--muted)]">{name}</dt>
              <dd className={`mt-0.5 break-words font-semibold ${bad ? 'text-[var(--danger)]' : ''}`}>{value}</dd>
            </div>
          ))}
        </dl>
        {can.start ? (
          <Button variant="outline" className="mt-5" disabled={busy} onClick={() => run(() => startTask(task, user), () => 'Vazifa “Ishda” holatiga o‘tdi.')}>
            Boshlash
          </Button>
        ) : null}
      </Card>

      {task.submitNote && ['check', 'done'].includes(task.status) ? (
        <Card title="Topshirilgan ish">
          <p className="whitespace-pre-line break-words text-sm">{task.submitNote}</p>
          {/^https?:\/\//.test(task.submitLink ?? '') ? (
            <a href={task.submitLink} target="_blank" rel="noopener noreferrer" className="mt-2 block break-all text-sm underline underline-offset-4">
              {task.submitLink}
            </a>
          ) : null}
          {points ? <p className="mt-4 text-sm font-semibold text-[var(--ok)]">{formatPoints(points.points)} ball yozildi</p> : null}
          {can.review ? (
            <form onSubmit={reject} noValidate className="mt-5 flex flex-col gap-4 border-t border-[var(--border)] pt-5">
              <Field id="task-reason" label="Nima noto'g'ri? (qaytarsangiz)" maxLength={500} value={reason} onChange={(event) => setReason(event.target.value)} />
              <div className="flex flex-wrap gap-2">
                <Button disabled={busy} onClick={() => run(() => approveTask(task, user), (total) => `Tasdiqlandi: ${total} ball.`)}>
                  Tasdiqlash
                </Button>
                <Button type="submit" variant="outline" disabled={busy}>
                  Xodimga qaytarish
                </Button>
              </div>
            </form>
          ) : null}
        </Card>
      ) : null}

      {canFinish ? (
        <Card title="Topshirish">
          <form onSubmit={finish} noValidate className="flex flex-col gap-4">
            <Field id="task-note" label="Izoh (shart emas)" placeholder="Masalan: hammasi joyida" maxLength={500} value={note} onChange={(event) => setNote(event.target.value)} />
            <Field id="task-link" label="Havola (shart emas)" type="url" placeholder="https://" maxLength={500} value={link} onChange={(event) => setLink(event.target.value)} />
            <Button type="submit" disabled={busy} className="self-start">
              Tugatish
            </Button>
          </form>
        </Card>
      ) : null}
    </div>
  );
}
