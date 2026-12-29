import { GripVertical } from 'lucide-react';
import {
  LEVEL_MAP,
  TASK_COLUMNS,
  columnOf,
  formatDueDate,
  isTaskOverdue,
  overdueDays,
} from '../../lib/tasks.js';

function getInitial(name) {
  const clean = (name || '?').trim();
  return clean ? clean[0].toUpperCase() : '?';
}

export default function TaskCard({
  task,
  canDrag = false,
  canEdit = false,
  canCancel = false,
  isDragging = false,
  isOverlay = false,
  isEmployee = false,
  onPointerDown,
  onEdit,
  onCancel,
  onQuickMove,
  onOpen,
}) {
  const level = LEVEL_MAP[task.level] ?? LEVEL_MAP.medium;
  const overdue = isTaskOverdue(task);
  const lateDays = overdueDays(task);

  return (
    <article
      data-task-id={task.id}
      onClick={onOpen ? (event) => !event.target.closest('button, select, a') && onOpen(task) : undefined}
      onPointerDown={canDrag && !isOverlay ? (event) => event.pointerType === 'mouse' && onPointerDown(event) : undefined}
      className={`group select-none rounded-xl border p-3.5 transition ${
        isOverlay
          ? 'w-64 rotate-[2.5deg] border-[var(--accent)] bg-[var(--panel-soft)] shadow-[0_18px_40px_rgba(0,0,0,0.65)] ring-2 ring-[var(--accent)]'
          : isDragging
            ? 'border-dashed border-[var(--accent)] bg-[var(--accent-soft)] opacity-40'
            : overdue
              ? 'border-[var(--danger)] bg-[var(--panel-soft)] hover:border-[var(--danger)]'
              : 'border-[var(--border)] bg-[var(--panel-soft)] hover:border-[var(--accent)] hover:bg-[var(--panel-soft)]'
      } ${canDrag && !isOverlay ? 'cursor-grab active:cursor-grabbing' : onOpen ? 'cursor-pointer' : ''}`}
    >
      <div className="flex items-start justify-between gap-2">
        <h3 className="min-w-0 flex-1 break-words text-[13px] font-bold leading-snug text-[var(--text)]">
          {onOpen ? (
            <button type="button" className="break-words text-left underline-offset-2 hover:underline" onClick={() => onOpen(task)}>
              {task.title}
            </button>
          ) : (
            task.title
          )}
        </h3>
        {/* Telefonda faqat shu tutqichdan suriladi, kartaning o'zi sahifani aylantiradi. */}
        {canDrag && !isOverlay ? (
          <span
            data-drag-handle
            aria-hidden="true"
            onPointerDown={(event) => event.pointerType !== 'mouse' && onPointerDown(event)}
            className="-m-2 hidden shrink-0 touch-none p-2 text-[var(--muted)] [@media(pointer:coarse)]:block"
          >
            <GripVertical className="h-4 w-4" />
          </span>
        ) : null}
        {!isOverlay && (canEdit || canCancel) ? (
          <div
            className="flex shrink-0 items-center gap-0.5 opacity-100 sm:opacity-0 sm:transition sm:group-hover:opacity-100 sm:focus-within:opacity-100"
            onPointerDown={(e) => e.stopPropagation()}
          >
            {canEdit ? (
              <button
                type="button"
                onClick={() => onEdit?.(task)}
                aria-label="Vazifani tahrirlash"
                title="Tahrirlash"
                className="rounded-md p-1 text-[var(--muted)] transition hover:bg-[var(--panel-soft)] hover:text-[var(--text)]"
              >
                <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M12 20h9" />
                  <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
                </svg>
              </button>
            ) : null}
            {canCancel ? (
              <button
                type="button"
                onClick={() => onCancel?.(task)}
                aria-label="Vazifani bekor qilish"
                title="Bekor qilish"
                className="rounded-md p-1 text-[var(--muted)] transition hover:bg-[var(--danger-soft)] hover:text-[var(--danger)]"
              >
                <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="10" />
                  <path d="M15 9l-6 6M9 9l6 6" />
                </svg>
              </button>
            ) : null}
          </div>
        ) : null}
      </div>

      {task.description ? (
        <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[var(--muted)]">
          {task.description}
        </p>
      ) : null}

      {task.status === 'back' ? (
        <p className="mt-2 rounded-lg bg-[var(--danger-soft)] px-2.5 py-1.5 text-xs text-[var(--danger)]">Qaytarildi: {task.backReason}</p>
      ) : null}

      <div className="mt-3 flex flex-wrap items-center gap-1.5">
        {task.status === 'check' ? (
          <span className="inline-flex items-center rounded-md border border-[var(--ok)] bg-[var(--ok-soft)] px-2 py-0.5 text-[10px] font-bold text-[var(--ok)]">Ish tugadi</span>
        ) : null}
        <span className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[10px] font-semibold ${level.badgeClass}`}>
          {level.label} · {task.points} ball
        </span>
        {overdue ? (
          <span className="inline-flex items-center rounded-md border border-[var(--danger)] bg-[var(--danger-soft)] px-2 py-0.5 text-[10px] font-bold text-[var(--danger)]">
            Kechikkan · {lateDays} kun
          </span>
        ) : task.dueDate ? (
          <span className="inline-flex items-center rounded-md border border-[var(--border)] bg-[var(--panel-soft)] px-2 py-0.5 text-[10px] font-medium text-[var(--muted)]">
            {formatDueDate(task.dueDate)}
          </span>
        ) : null}
      </div>

      <div className="mt-3 flex items-center justify-between gap-2 border-t border-[var(--border)] pt-2.5">
        <div className="flex min-w-0 items-center gap-1.5">
          <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full border border-[var(--accent)] bg-[var(--accent-soft)] text-[10px] font-bold text-[var(--accent)]">
            {getInitial(task.assigneeName)}
          </span>
          <span className="truncate text-[11px] font-medium text-[var(--muted)]">
            {task.assigneeName || 'Biriktirilmagan'}
          </span>
        </div>

        {!isOverlay && canDrag && onQuickMove ? (
          <div onPointerDown={(e) => e.stopPropagation()} className="shrink-0">
            <select
              aria-label="Ustunga ko'chirish"
              value={columnOf(task)}
              onChange={(e) => onQuickMove(task, e.target.value)}
              className="rounded-md border border-[var(--border)] bg-[var(--panel)] px-1.5 py-0.5 text-[10px] font-medium text-[var(--muted)] outline-none focus:border-[var(--accent)]"
            >
              {TASK_COLUMNS.map((col) => (
                <option
                  key={col.key}
                  value={col.key}
                  disabled={isEmployee && col.key === 'done'}
                >
                  {col.label}
                  {isEmployee && col.key === 'done' ? ' (yopiq)' : ''}
                </option>
              ))}
            </select>
          </div>
        ) : null}
      </div>
    </article>
  );
}
