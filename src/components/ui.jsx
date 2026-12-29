// Umumiy UI komponentlar kutubxonasi (Premium Dark Design System).
// Ranglar: bg #090909, secondary #101010, card #151515, elevated #1C1C1C,
// border #292929, accent #6366F1, success #22C55E, error #EF4444.

const INPUT_CLASS =
  'w-full rounded-[10px] border bg-[var(--bg-secondary)] px-4 py-2.5 text-sm text-[var(--text)] outline-none transition placeholder:text-[var(--muted)] focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent-soft)]';

const BUTTON_VARIANTS = {
  primary:
    'bg-[var(--accent)] text-[var(--on-accent)] hover:bg-[var(--accent-strong)]',
  outline:
    'border border-[var(--border)] bg-[var(--panel-soft)] text-[var(--text)] hover:border-[var(--accent)]/70 hover:bg-[#242424]',
  soft:
    'border border-[#6366F1]/30 bg-[var(--accent-soft)] text-[#a5b4fc] hover:bg-[var(--accent)] hover:text-white',
  ghost:
    'text-[var(--text-secondary)] hover:bg-[var(--panel-soft)] hover:text-[var(--text)]',
  danger:
    'border border-[#EF4444]/30 bg-[#EF4444]/15 text-[#f87171] hover:bg-[#EF4444] hover:text-white',
};

const BADGE_VARIANTS = {
  neutral: 'border-[var(--border)] bg-[var(--panel-soft)] text-[var(--text-secondary)]',
  accent: 'border-[#6366F1]/30 bg-[var(--accent-soft)] text-[#a5b4fc]',
  success: 'border-[#22C55E]/30 bg-[#22C55E]/15 text-[#4ade80]',
  error: 'border-[#EF4444]/30 bg-[#EF4444]/15 text-[#f87171]',
  warning: 'border-amber-500/30 bg-amber-500/15 text-amber-400',
};

export function buttonClass(variant = 'primary', className = '') {
  const tone = BUTTON_VARIANTS[variant] ?? BUTTON_VARIANTS.primary;
  return `inline-flex items-center justify-center gap-2 rounded-[10px] px-4 py-2.5 text-sm font-medium transition ${tone} ${className}`;
}

export function Brand({ className = '' }) {
  return (
    <span className={`inline-flex items-center gap-2.5 text-base font-bold tracking-tight text-[var(--text)] ${className}`}>
      <span
        aria-hidden="true"
        className="grid h-8 w-8 place-items-center rounded-[10px] bg-[var(--accent)] text-white"
      >
        <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 2L3 7l9 5 9-5-9-5z" />
          <path d="M3 17l9 5 9-5" />
          <path d="M3 12l9 5 9-5" />
        </svg>
      </span>
      <span>birga</span>
    </span>
  );
}

export function Button({ variant = 'primary', className = '', type = 'button', children, ...props }) {
  return (
    <button type={type} className={buttonClass(variant, className)} {...props}>
      {children}
    </button>
  );
}

export function IconButton({ className = '', label, children, ...props }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] border border-[var(--border)] bg-[var(--panel)] text-[var(--text-secondary)] transition hover:border-[var(--accent)]/60 hover:bg-[var(--panel-soft)] hover:text-[var(--text)] ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

export function Card({ className = '', children, ...props }) {
  return (
    <div
      className={`rounded-[16px] border border-[var(--border)] bg-[var(--panel)] ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}

export function Badge({ variant = 'neutral', className = '', children }) {
  const tone = BADGE_VARIANTS[variant] ?? BADGE_VARIANTS.neutral;
  return (
    <span className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[12px] font-medium ${tone} ${className}`}>
      {children}
    </span>
  );
}

export function Avatar({ name = '?', size = 'md', className = '' }) {
  const parts = (name || '?').trim().split(/\s+/);
  const label = parts
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('');
  const sizeClass =
    size === 'sm' ? 'h-6 w-6 text-[10px]' : size === 'lg' ? 'h-11 w-11 text-sm' : 'h-9 w-9 text-xs';
  return (
    <span
      title={name}
      className={`inline-grid shrink-0 place-items-center rounded-full border border-[#6366F1]/40 bg-[var(--accent-soft)] font-semibold text-[#a5b4fc] ${sizeClass} ${className}`}
    >
      {label}
    </span>
  );
}

export function Toggle({ checked, onChange, label }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange?.(!checked)}
      className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition ${
        checked
          ? 'border-[var(--accent)] bg-[var(--accent)]'
          : 'border-[var(--border)] bg-[var(--panel-soft)]'
      }`}
    >
      <span
        className={`h-4 w-4 rounded-full bg-white transition-transform ${
          checked ? 'translate-x-6' : 'translate-x-1'
        }`}
      />
    </button>
  );
}

export function Checkbox({ checked, onChange, label, id }) {
  return (
    <label htmlFor={id} className="inline-flex cursor-pointer items-center gap-2 text-sm text-[var(--text-secondary)]">
      <input
        id={id}
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange?.(e.target.checked)}
        className="h-4 w-4 rounded border-[var(--border)] bg-[var(--bg-secondary)] accent-[#6366F1]"
      />
      {label ? <span>{label}</span> : null}
    </label>
  );
}

export function Tooltip({ text, children }) {
  return (
    <span className="group/tip relative inline-flex">
      {children}
      <span className="pointer-events-none absolute left-1/2 top-full z-50 mt-2 -translate-x-1/2 whitespace-nowrap rounded-lg border border-[var(--border)] bg-[var(--panel-soft)] px-2.5 py-1 text-[12px] font-medium text-[var(--text)] opacity-0 shadow-xl transition group-hover/tip:opacity-100">
        {text}
      </span>
    </span>
  );
}

export function Pagination({ page, totalPages, totalItems, pageSize, onPageChange }) {
  if (totalPages <= 1) return null;
  const start = (page - 1) * pageSize + 1;
  const end = Math.min(totalItems, page * pageSize);

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border)] px-4 py-3 text-[12px] font-medium text-[var(--text-secondary)] sm:px-6">
      <span>
        {start}–{end} / jami <strong className="text-[var(--text)]">{totalItems}</strong>
      </span>
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          className="rounded-[10px] border border-[var(--border)] bg-[var(--panel-soft)] px-3 py-1.5 text-[12px] font-medium text-[var(--text)] transition hover:border-[var(--accent)]/60 disabled:opacity-40"
        >
          Oldingi
        </button>
        <span className="px-2 text-[var(--muted)]">
          {page} / {totalPages}
        </span>
        <button
          type="button"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
          className="rounded-[10px] border border-[var(--border)] bg-[var(--panel-soft)] px-3 py-1.5 text-[12px] font-medium text-[var(--text)] transition hover:border-[var(--accent)]/60 disabled:opacity-40"
        >
          Keyingi
        </button>
      </div>
    </div>
  );
}

export function EmptyState({ icon, title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-[16px] border border-dashed border-[var(--border)] bg-[var(--bg-secondary)] px-6 py-12 text-center">
      {icon ? (
        <div className="mb-3 grid h-11 w-11 place-items-center rounded-[12px] border border-[var(--border)] bg-[var(--panel-soft)] text-[var(--muted)]">
          {icon}
        </div>
      ) : null}
      <p className="text-[16px] font-semibold text-[var(--text)]">{title}</p>
      {description ? (
        <p className="mt-1 max-w-sm text-sm text-[var(--text-secondary)]">{description}</p>
      ) : null}
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  );
}

export function Field({ id, label, error, hint, ...props }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-[12px] font-medium text-[var(--text-secondary)]">
        {label}
      </label>
      <input
        id={id}
        {...props}
        className={`${INPUT_CLASS} ${error ? 'border-[var(--danger)]' : 'border-[var(--border)]'}`}
      />
      {error ? (
        <p className="text-[12px] text-[var(--danger)]">{error}</p>
      ) : hint ? (
        <p className="text-[12px] text-[var(--muted)]">{hint}</p>
      ) : null}
    </div>
  );
}

export function SelectField({ id, label, options, ...props }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-[12px] font-medium text-[var(--text-secondary)]">
        {label}
      </label>
      <select id={id} {...props} className={`${INPUT_CLASS} border-[var(--border)]`}>
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </div>
  );
}

// Landing bo'limlari uchun umumiy sarlavha, oraliq va kenglik (max 1280px).
export function SectionShell({ id, eyebrow, title, owner, children, className = '' }) {
  return (
    <section id={id} className={`scroll-mt-24 border-t border-[var(--border)] py-16 sm:py-20 ${className}`}>
      <div className="mx-auto w-full max-w-[1280px] px-4 sm:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            {eyebrow ? (
              <p className="text-[12px] font-medium uppercase tracking-[0.16em] text-[var(--accent)]">
                {eyebrow}
              </p>
            ) : null}
            {title ? (
              <h2 className="mt-2 text-2xl font-semibold tracking-tight text-[var(--text)] sm:text-[28px]">
                {title}
              </h2>
            ) : null}
          </div>
          {owner ? (
            <span className="rounded-[10px] border border-[var(--border)] bg-[var(--panel)] px-3 py-1.5 text-[12px] font-medium text-[var(--text-secondary)]">
              Bo'lim egasi: {owner}
            </span>
          ) : null}
        </div>
        <div className="mt-8">{children}</div>
      </div>
    </section>
  );
}

// Hali tayyor bo'lmagan bo'limlar uchun joy egallovchi karta.
export function PageStub({ title, owner, note }) {
  return (
    <div className="rounded-[16px] border border-dashed border-[var(--border)] bg-[var(--panel)] p-8 text-center">
      <Badge variant="accent">Tez orada</Badge>
      <h2 className="mt-4 text-[22px] font-semibold tracking-tight text-[var(--text)]">{title}</h2>
      {owner ? (
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Bo'lim egasi: <span className="font-semibold text-[var(--text)]">{owner}</span>
        </p>
      ) : null}
      <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-[var(--muted)]">
        {note ?? "Bu bo'lim hozircha tayyor emas. Uning JSX faylini bo'lim egasi qo'shadi."}
      </p>
    </div>
  );
}
