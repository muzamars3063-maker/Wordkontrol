import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Button, Modal, buttonClass } from '../ui.jsx';
import { taskActions } from '../../lib/points.js';
import { ROLE_LABELS, isManager } from '../../lib/roles.js';
import { STATUS_LABELS, formatDueDate, moveTask } from '../../lib/tasks.js';

const FIELD =
  'w-full rounded-[10px] border border-[var(--border)] bg-[var(--bg-2)] px-3.5 py-2.5 text-sm text-[var(--text)] outline-none transition placeholder:text-[var(--faint)] focus:border-[var(--accent)]';

// Xodimga ko'rinadigan holat nomi.
export const workStatus = (task) => (task.status === 'check' ? 'Ish tugadi' : STATUS_LABELS[task.status]);

// Tasdiqlash yoki rad etish. Rad etilsa vazifa xodimga qaytadi.
export const approveTask = (task, user) => moveTask(task, 'done', user);
export const rejectTask = (task, user, reason) => moveTask(task, 'work', user, reason.trim().length < 3 ? `${ROLE_LABELS[user.role]} tasdiqlamadi` : reason);

// Vazifa ustiga bosilganda ochiladi. Xodim "Tugatish"ni, direktor yoki rahbar "Tasdiqlash / Bekor qilish"ni ko'radi.
export default function TaskSheet({ task, user, startRejecting = false, onClose, onMessage }) {
  const [note, setNote] = useState('');
  const [rejecting, setRejecting] = useState(startRejecting);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const id = task?.id;
  useEffect(() => {
    setNote('');
    setError('');
    setRejecting(startRejecting);
  }, [id, startRejecting]);
  if (!task) return null;

  const own = task.assigneeUid === user.uid;
  const canFinish = own && ['new', 'work', 'back'].includes(task.status);
  const canReview = taskActions(task, user).review;

  async function run(action, message, close) {
    if (busy) return;
    setBusy(true);
    setError('');
    try {
      const result = await action();
      setNote('');
      onMessage?.(message(result));
      if (close) onClose();
    } catch (reason) {
      setError(reason?.message || "Saqlanmadi. Qayta urinib ko'ring.");
    } finally {
      setBusy(false);
    }
  }
  const finish = () => run(() => moveTask(task, 'check', user, note.trim() || 'Ish tugadi'), () => `"${task.title}": ish tugadi, tasdiqlashga yuborildi.`);
  const approve = () => run(() => approveTask(task, user), (points) => `"${task.title}" tasdiqlandi: ${points} ball.`, true);
  const reject = () => run(() => rejectTask(task, user, note), () => `"${task.title}" bekor qilindi va xodimga qaytarildi.`, true);

  return (
    <Modal open title={task.title} onClose={onClose}>
      {task.description ? <p className="mb-4 break-words text-sm">{task.description}</p> : null}
      <dl className="grid grid-cols-2 gap-3 text-sm">
        {[
          ['Kimga', task.assigneeName || '—'],
          ['Muddat', formatDueDate(task.dueDate)],
          ['Ball', task.points],
          ['Holat', workStatus(task)],
        ].map(([name, value]) => (
          <div key={name}>
            <dt className="text-[var(--muted)]">{name}</dt>
            <dd className="break-words font-semibold">{value}</dd>
          </div>
        ))}
      </dl>
      {task.status === 'back' && task.backReason ? (
        <p className="mt-4 break-words rounded-xl bg-[var(--danger-soft)] px-3 py-2 text-sm text-[var(--danger)]">Tasdiqlanmadi: {task.backReason}</p>
      ) : null}
      {task.status === 'check' && task.submitNote ? (
        <p className="mt-4 break-words rounded-xl bg-[var(--panel-soft)] px-3 py-2 text-sm">Xodim izohi: {task.submitNote}</p>
      ) : null}
      {task.status === 'check' && !canReview ? (
        <p role="status" className="mt-4 rounded-xl bg-[var(--accent-soft)] px-3 py-2 text-sm font-semibold">
          Ish tugadi. Tasdiqlash kutilmoqda.
        </p>
      ) : null}

      {canFinish || (canReview && rejecting) ? (
        <label className="mt-4 block text-sm font-medium">
          {canFinish ? 'Izoh (shart emas)' : "Nima noto'g'ri? (shart emas)"}
          <textarea
            rows={2}
            maxLength={500}
            value={note}
            onChange={(event) => setNote(event.target.value)}
            placeholder={canFinish ? 'Masalan: hammasi joyida' : 'Masalan: ikkita stol qolib ketgan'}
            className={`${FIELD} mt-1.5`}
          />
        </label>
      ) : null}
      {error ? (
        <p role="alert" className="mt-4 rounded-xl bg-[var(--danger-soft)] px-3 py-2 text-sm text-[var(--danger)]">
          {error}
        </p>
      ) : null}

      <div className="mt-5 flex flex-wrap justify-end gap-2">
        {user.role === 'admin' ? null : (
          <Link to={`${isManager(user) ? '/panel' : '/ish'}/vazifa/${task.id}`} className={buttonClass('ghost', 'mr-auto')}>
            To'liq ochish
          </Link>
        )}
        {canFinish ? (
          <Button disabled={busy} onClick={finish}>
            Tugatish
          </Button>
        ) : null}
        {canReview && !rejecting ? (
          <>
            <Button variant="outline" disabled={busy} onClick={() => setRejecting(true)}>
              Bekor qilish
            </Button>
            <Button disabled={busy} onClick={approve}>
              Tasdiqlash
            </Button>
          </>
        ) : null}
        {canReview && rejecting ? (
          <>
            <Button variant="outline" disabled={busy} onClick={() => setRejecting(false)}>
              Ortga
            </Button>
            <Button variant="danger" disabled={busy} onClick={reject}>
              Xodimga qaytarish
            </Button>
          </>
        ) : null}
      </div>
    </Modal>
  );
}
