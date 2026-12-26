// Umumiy foiz chizig'i (bo'lim egasi: Mubina).
// Ishlatilishi: <Progress value={60} label="Zaldan tilaklar" />

// Qiymatni 0-100 oralig'idagi butun songa keltiradi (pastga, 99.5 -> 99); son bo'lmasa 0.
function toPercent(value) {
  const number = Number(value);
  if (!Number.isFinite(number)) return 0;
  return Math.min(100, Math.max(0, Math.floor(number + 1e-9)));
}

export default function Progress({ value, label, className = '' }) {
  const percent = toPercent(value);

  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      <div className="flex items-baseline justify-between gap-3 text-sm">
        {label ? <span className="min-w-0 break-words font-medium text-[var(--text)]">{label}</span> : null}
        <span className="ml-auto font-semibold tabular-nums text-[var(--accent)]">{percent}%</span>
      </div>
      <div
        role="progressbar"
        aria-label={label || 'Bajarilgan foiz'}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
        className="h-2.5 overflow-hidden rounded-full bg-[var(--accent-soft)]"
      >
        <div
          className="h-full rounded-full bg-[var(--accent)] transition-[width] duration-700 ease-out motion-reduce:transition-none"
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}
