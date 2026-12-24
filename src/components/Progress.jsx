export default function Progress({ value = 0, max = 100, label, hint, tone = 'accent' }) {
  const safeMax = max > 0 ? max : 1;
  const percent = Math.min(100, Math.max(0, Math.round((value / safeMax) * 100)));
  const barColor = tone === 'info' ? 'bg-[var(--info)]' : 'bg-[var(--accent)]';

  return (
    <div className="w-full">
      {label || hint ? (
        <div className="mb-1 flex items-center justify-between gap-3 text-xs text-[var(--muted)]">
          <span>{label}</span>
          <span>{hint ?? `${percent}%`}</span>
        </div>
      ) : null}
      <div
        className="h-2 w-full overflow-hidden rounded-full bg-[var(--panel-soft)]"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={safeMax}
        aria-valuenow={Math.min(value, safeMax)}
        aria-label={label || 'progress'}
      >
        <div
          className={`h-full rounded-full transition-[width] duration-300 ${barColor}`}
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}
