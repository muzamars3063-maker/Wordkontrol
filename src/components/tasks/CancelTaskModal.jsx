import { useEffect, useState } from 'react';
import { useEscape } from './useEscape.js';
import { Button, buttonClass } from '../ui.jsx';

const CANCEL_TEXT = {
  title: 'Vazifani bekor qilish',
  about: "vazifasi bekor qilinadi. Tarixda saqlanishi uchun sababini yozing.",
  label: 'Bekor qilish sababi',
  placeholder: "Masalan: Tadbir boshqa kunga ko'chirildi...",
  empty: 'Bekor qilish sababini yozish majburiy.',
  confirm: 'Bekor qilish',
  danger: true,
};

// Sabab yoki izoh so'raydigan oyna: bekor qilish, topshirish va qaytarishda ishlatiladi.
export default function CancelTaskModal({ open, task, onClose, onConfirm, text = CANCEL_TEXT }) {
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEscape(open, onClose);

  useEffect(() => {
    if (!open) return;
    setReason('');
    setError('');
    setBusy(false);
  }, [open, task]);

  if (!open || !task) return null;

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    if (!reason.trim()) {
      setError(text.empty);
      return;
    }
    setBusy(true);
    try {
      await onConfirm(task, reason.trim());
      onClose();
    } catch (err) {
      setError(err?.message || "Saqlab bo'lmadi.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cancel-task-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl border border-[var(--border)] bg-[var(--panel)] p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 id="cancel-task-title" className="text-xl font-extrabold tracking-tight">
          {text.title}
        </h2>
        <p className="mt-1.5 text-sm text-[var(--muted)]">
          <strong className="text-[var(--text)]">"{task.title}"</strong> {text.about}
        </p>

        <form onSubmit={handleSubmit} className="mt-4 flex flex-col gap-3" noValidate>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="cancel-reason" className="text-sm font-medium text-[var(--text)]">
              {text.label}
            </label>
            <textarea
              id="cancel-reason"
              rows={3}
              placeholder={text.placeholder}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-sm text-[var(--text)] outline-none transition placeholder:text-[var(--muted)] focus:border-[var(--danger)] focus:ring-2 focus:ring-[var(--danger)]"
              autoFocus
            />
          </div>

          {error ? (
            <p role="alert" className="rounded-lg border border-[var(--danger)] bg-[var(--danger-soft)] px-3 py-2 text-sm text-[var(--danger)]">
              {error}
            </p>
          ) : null}

          <div className="mt-2 flex items-center justify-end gap-2">
            <Button variant="outline" onClick={onClose} disabled={busy}>
              Orqaga
            </Button>
            <button
              type="submit"
              disabled={busy}
              className={buttonClass(text.danger ? 'danger' : 'primary')}
            >
              {busy ? 'Saqlanmoqda...' : text.confirm}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
