import {
  LEVEL_MAP,
  TASK_COLUMNS,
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
}) {
  const level = LEVEL_MAP[task.level] ?? LEVEL_MAP.medium;
  const overdue = isTaskOverdue(task);
  const lateDays = overdueDays(task);

  return (
    <article
      data-task-id={task.id}
      onPointerDown={canDrag && !isOverlay ? onPointerDown : undefined}
      className={`group select-none rounded-[16px] border p-4 transition ${
        isOverlay
          ? 'w-64 rotate-[2.5deg] border-[#6366F1] bg-[#1C1C1C] shadow-[0_20px_48px_rgba(0,0,0,0.75)] ring-2 ring-[#6366F1]/35'
          : isDragging
            ? 'border-dashed border-[#6366F1]/50 bg-[var(--accent-soft)]/30 opacity-40'
            : overdue
              ? 'border-[#EF4444]/40 bg-[var(--panel)] hover:border-[#EF4444]/75'
              : 'border-[var(--border)] bg-[var(--panel)] hover:border-[#6366F1]/60 hover:bg-[var(--panel-soft)]'
      } ${canDrag && !isOverlay ? 'cursor-grab active:cursor-grabbing' : ''}`}
      style={canDrag && !isOverlay ? { touchAction: 'none' } : undefined}
    >
      <div className="flex items-start justify-between gap-2">
        <h3 className="text-[13px] font-bold leading-snug text-[var(--text)]">{task.title}</h3>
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
                className="rounded-md p-1 text-[var(--muted)] transition hover:bg-rose-500/15 hover:text-rose-400"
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

      <div className="mt-3 flex flex-wrap items-center gap-1.5">
        <span className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-medium ${level.badgeClass}`}>
          {level.label} · {task.points} ball
        </span>
        {overdue ? (
          <span className="inline-flex items-center rounded-md border border-[#EF4444]/30 bg-[#EF4444]/15 px-2 py-0.5 text-[11px] font-semibold text-[#f87171]">
            Kechikkan ({lateDays}k)
          </span>
        ) : task.dueDate ? (
          <span className="inline-flex items-center rounded-md border border-[var(--border)] bg-[var(--panel-soft)] px-2 py-0.5 text-[11px] font-medium text-[var(--text-secondary)]">
            {formatDueDate(task.dueDate)}
          </span>
        ) : null}
      </div>

      <div className="mt-3 flex items-center justify-between gap-2 border-t border-[var(--border)] pt-3">
        <div className="flex min-w-0 items-center gap-2">
          <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full border border-[#6366F1]/40 bg-[var(--accent-soft)] text-[10px] font-semibold text-[#a5b4fc]">
            {getInitial(task.assigneeName)}
          </span>
          <span className="truncate text-[12px] font-medium text-[var(--text-secondary)]">
            {task.assigneeName || 'Biriktirilmagan'}
          </span>
        </div>

        {!isOverlay && canDrag && onQuickMove ? (
          <div onPointerDown={(e) => e.stopPropagation()} className="shrink-0">
            <select
              aria-label="Ustunga ko'chirish"
              value={task.status}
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
