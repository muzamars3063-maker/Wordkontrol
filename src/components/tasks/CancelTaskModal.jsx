import { useEffect, useState } from 'react';
import { Button } from '../ui.jsx';

export default function CancelTaskModal({ open, task, onClose, onConfirm }) {
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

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
      setError('Bekor qilish sababini yozish majburiy.');
      return;
    }
    setBusy(true);
    try {
      await onConfirm(task, reason.trim());
      onClose();
    } catch (err) {
      setError(err?.message || 'Bekor qilib bo\'lmadi.');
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
        className="w-full max-w-md rounded-[16px] border border-[var(--border)] bg-[var(--panel)] p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 id="cancel-task-title" className="text-xl font-extrabold tracking-tight">
          Vazifani bekor qilish
        </h2>
        <p className="mt-1.5 text-sm text-[var(--muted)]">
          <strong className="text-[var(--text)]">"{task.title}"</strong> vazifasi bekor qilinadi.
          Tarixda saqlanishi uchun sababini yozing.
        </p>

        <form onSubmit={handleSubmit} className="mt-4 flex flex-col gap-3" noValidate>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="cancel-reason" className="text-sm font-medium text-[var(--text)]">
              Bekor qilish sababi
            </label>
            <textarea
              id="cancel-reason"
              rows={3}
              placeholder="Masalan: Tadbir boshqa kunga ko'chirildi..."
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="w-full rounded-[10px] border border-[var(--border)] bg-[var(--bg-secondary)] px-3.5 py-2.5 text-sm text-[var(--text)] outline-none transition placeholder:text-[var(--muted)] focus:border-[#EF4444] focus:ring-2 focus:ring-[#EF4444]/20"
              autoFocus
            />
          </div>

          {error ? (
            <p role="alert" className="rounded-lg border border-rose-500/30 bg-rose-500/15 px-3 py-2 text-sm text-rose-300">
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
              className="inline-flex items-center justify-center rounded-lg bg-rose-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-rose-600 disabled:opacity-50"
            >
              {busy ? 'Bekor qilinmoqda...' : 'Bekor qilish'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
