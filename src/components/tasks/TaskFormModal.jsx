import { useEffect, useState } from 'react';
import { useEscape } from './useEscape.js';
import { ROLE_LABELS } from '../../lib/roles.js';
import { Button } from '../ui.jsx';
import {
  ALL_ASSIGNEES_VALUE,
  TASK_LEVELS,
  addDaysIso,
  workersOf,
} from '../../lib/tasks.js';

const INPUT_CLASS =
  'w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-sm text-[var(--text)] outline-none transition placeholder:text-[var(--muted)] focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent-soft)]';

export default function TaskFormModal({
  open,
  mode = 'create',
  initialTask = null,
  members = [],
  presetUid = '',
  onClose,
  onSubmit,
}) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [level, setLevel] = useState('medium');
  const [assigneeUid, setAssigneeUid] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const allTargets = workersOf(members);

  useEscape(open, onClose);

  useEffect(() => {
    if (!open) return;
    setError('');
    setBusy(false);

    if (mode === 'edit' && initialTask) {
      setTitle(initialTask.title || '');
      setDescription(initialTask.description || '');
      setDueDate(initialTask.dueDate || '');
      setLevel(initialTask.level || 'medium');
      setAssigneeUid(initialTask.assigneeUid || '');
    } else {
      setTitle('');
      setDescription('');
      setDueDate(addDaysIso(2));
      setLevel('medium');
      setAssigneeUid(presetUid || allTargets[0]?.uid || '');
    }
  }, [open, mode, initialTask, members.length, presetUid]);

  if (!open) return null;

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    if (!title.trim()) {
      setError('Vazifa nomini kiriting.');
      return;
    }
    if (!assigneeUid) {
      setError("Kimga biriktirilishini tanlang.");
      return;
    }
    setBusy(true);
    try {
      await onSubmit({
        title: title.trim(),
        description: description.trim(),
        dueDate,
        level,
        assigneeUid,
      });
      onClose();
    } catch (err) {
      setError(err?.message || "Saqlashda xatolik yuz berdi.");
    } finally {
      setBusy(false);
    }
  }

  const isAssignAll = mode === 'create' && assigneeUid === ALL_ASSIGNEES_VALUE;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="task-form-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-2xl border border-[var(--border)] bg-[var(--panel)] p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 id="task-form-title" className="text-xl font-extrabold tracking-tight">
              {mode === 'edit' ? 'Vazifani tahrirlash' : 'Yangi vazifa'}
            </h2>
            <p className="mt-1 text-xs text-[var(--muted)]">
              {mode === 'edit'
                ? "O'zgarishlar barcha ekranlarda darhol yangilanadi."
                : "Nomi, tavsif, muddat, daraja va kimga biriktirilishini kiriting."}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Oynani yopish"
            className="grid h-8 w-8 place-items-center rounded-full border border-[var(--border)] text-[var(--muted)] transition hover:border-[var(--accent)] hover:text-[var(--text)]"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 flex flex-col gap-4" noValidate>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="task-title" className="text-sm font-medium text-[var(--text)]">
              Vazifa nomi
            </label>
            <input
              id="task-title"
              type="text"
              placeholder="Masalan: Menyu narxini yangilash"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className={INPUT_CLASS}
              autoFocus
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="task-desc" className="text-sm font-medium text-[var(--text)]">
              Tavsif
            </label>
            <textarea
              id="task-desc"
              rows={3}
              placeholder="Nima qilish kerakligi haqida qisqa izoh..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className={INPUT_CLASS}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="task-due" className="text-sm font-medium text-[var(--text)]">
                Muddat
              </label>
              <input
                id="task-due"
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className={INPUT_CLASS}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="task-level" className="text-sm font-medium text-[var(--text)]">
                Daraja
              </label>
              <select
                id="task-level"
                value={level}
                onChange={(e) => setLevel(e.target.value)}
                className={INPUT_CLASS}
              >
                {TASK_LEVELS.map((item) => (
                  <option key={item.key} value={item.key}>
                    {item.label} ({item.points} ball)
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="task-assignee" className="text-sm font-medium text-[var(--text)]">
              Kimga
            </label>
            <select
              id="task-assignee"
              value={assigneeUid}
              onChange={(e) => setAssigneeUid(e.target.value)}
              className={INPUT_CLASS}
            >
              {mode === 'create' ? (
                <option value={ALL_ASSIGNEES_VALUE}>
                  Hammaga ({allTargets.length} ta alohida vazifa ochiladi)
                </option>
              ) : null}
              {members.map((member) => (
                <option key={member.uid} value={member.uid}>
                  {member.name} ({ROLE_LABELS[member.role]})
                </option>
              ))}
            </select>

            {isAssignAll ? (
              <p className="rounded-lg border border-[var(--accent)] bg-[var(--accent-soft)] px-3 py-2 text-xs font-medium text-[var(--accent)]">
                "Hammaga" tanlandi: har bir xodim uchun alohida vazifa kartasi ochiladi (jami{' '}
                {allTargets.length} ta).
              </p>
            ) : null}
          </div>

          {error ? (
            <p role="alert" className="rounded-lg border border-[var(--danger)] bg-[var(--danger-soft)] px-3 py-2 text-sm text-[var(--danger)]">
              {error}
            </p>
          ) : null}

          <div className="mt-1 flex items-center justify-end gap-2">
            <Button variant="outline" onClick={onClose} disabled={busy}>
              Bekor
            </Button>
            <Button type="submit" disabled={busy}>
              {busy
                ? 'Saqlanmoqda...'
                : mode === 'edit'
                  ? 'Saqlash'
                  : isAssignAll
                    ? `${allTargets.length} ta vazifa ochish`
                    : 'Vazifa qo\'shish'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
