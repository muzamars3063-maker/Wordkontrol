// Umumiy UI qismlari. Landing va admin panelning barcha bo'limlari shu
// komponentlardan foydalanadi, shunda sakkiz blok bitta saytdek ko'rinadi.

const INPUT_CLASS =
  'w-full rounded-xl border bg-[var(--panel)] px-3.5 py-2.5 text-sm text-[var(--text)] outline-none transition placeholder:text-[var(--muted)]/60 focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent-soft)]';

const BUTTON_VARIANTS = {
  primary: 'bg-[var(--accent)] text-[var(--on-accent)] hover:bg-[var(--accent-strong)]',
  outline:
    'border border-[var(--border)] bg-[var(--panel)] text-[var(--text)] hover:border-[var(--accent)] hover:text-[var(--accent)]',
  soft: 'bg-[var(--accent-soft)] text-[var(--accent)] hover:bg-[var(--accent)] hover:text-[var(--on-accent)]',
  ghost: 'text-[var(--muted)] hover:text-[var(--text)]',
};

export function buttonClass(variant = 'primary', className = '') {
  const tone = BUTTON_VARIANTS[variant] ?? BUTTON_VARIANTS.primary;
  return `inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition ${tone} ${className}`;
}

export function Brand({ className = '' }) {
  return (
    <span className={`inline-flex items-center gap-1 text-xl font-extrabold tracking-tight text-[var(--accent)] ${className}`}>
      birga
      <span aria-hidden="true" className="mb-0.5 h-2 w-2 rounded-full bg-current" />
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

export function Field({ id, label, error, hint, ...props }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium text-[var(--text)]">
        {label}
      </label>
      <input
        id={id}
        {...props}
        className={`${INPUT_CLASS} ${error ? 'border-[var(--danger)]' : 'border-[var(--border)]'}`}
      />
      {error ? (
        <p className="text-xs text-[var(--danger)]">{error}</p>
      ) : hint ? (
        <p className="text-xs text-[var(--muted)]">{hint}</p>
      ) : null}
    </div>
  );
}

export function SelectField({ id, label, options, ...props }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium text-[var(--text)]">
        {label}
      </label>
      <select id={id} {...props} className={`${INPUT_CLASS} border-[var(--border)]`}>
        {options.map((option) => {
          const value = typeof option === 'string' ? option : option.value;
          const label = typeof option === 'string' ? option : option.label;
          return (
            <option key={value} value={value}>
              {label}
            </option>
          );
        })}
      </select>
    </div>
  );
}

// Landing bo'limlari uchun umumiy sarlavha, oraliq va kenglik.
export function SectionShell({ id, eyebrow, title, owner, children, className = '' }) {
  return (
    <section id={id} className={`scroll-mt-24 border-t border-[var(--border)] py-14 sm:py-20 ${className}`}>
      <div className="mx-auto w-full max-w-6xl px-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            {eyebrow ? (
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[var(--accent)]">{eyebrow}</p>
            ) : null}
            {title ? (
              <h2 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">{title}</h2>
            ) : null}
          </div>
          {owner ? (
            <span className="rounded-full border border-[var(--border)] bg-[var(--panel)] px-3 py-1 text-xs text-[var(--muted)]">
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
    <div className="rounded-2xl border border-dashed border-[var(--border)] bg-[var(--panel)] p-8 text-center">
      <span className="inline-flex rounded-full bg-[var(--accent-soft)] px-3 py-1 text-xs font-semibold text-[var(--accent)]">
        Tez orada
      </span>
      <h2 className="mt-4 text-xl font-extrabold tracking-tight">{title}</h2>
      {owner ? (
        <p className="mt-1 text-sm text-[var(--muted)]">
          Bo'lim egasi: <span className="font-semibold text-[var(--text)]">{owner}</span>
        </p>
      ) : null}
      <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-[var(--muted)]">
        {note ?? "Bu bo'lim hozircha tayyor emas. Uning JSX faylini bo'lim egasi qo'shadi."}
      </p>
    </div>
  );
}
