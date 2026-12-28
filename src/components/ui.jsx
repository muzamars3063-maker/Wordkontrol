// Umumiy komponentlar. Hamma sahifa shulardan foydalanadi, yangisi yasalmaydi.
// Ko'rinishi: /dizayn sahifasida.
import { useEffect, useId, useRef } from 'react';
import { ChevronDown, ChevronLeft, ChevronRight, Search, X } from 'lucide-react';

const INPUT_CLASS =
  'w-full rounded-[10px] border bg-[var(--bg-2)] px-3.5 py-2.5 text-sm text-[var(--text)] outline-none transition placeholder:text-[var(--faint)] focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent-soft)] disabled:opacity-50';

const BUTTON_VARIANTS = {
  primary: 'bg-[var(--accent)] text-[var(--on-accent)] hover:bg-[var(--accent-strong)]',
  outline: 'border border-[var(--border)] bg-[var(--panel)] text-[var(--text)] hover:bg-[var(--panel-soft)]',
  soft: 'bg-[var(--accent-soft)] text-[var(--text)] hover:bg-[var(--accent)]',
  danger: 'bg-[var(--danger)] text-[var(--on-accent)] hover:opacity-90',
  ghost: 'text-[var(--muted)] hover:bg-[var(--panel-soft)] hover:text-[var(--text)]',
};

export function buttonClass(variant = 'primary', className = '') {
  const tone = BUTTON_VARIANTS[variant] ?? BUTTON_VARIANTS.primary;
  return `inline-flex items-center justify-center gap-2 rounded-[10px] px-4 py-2.5 text-sm font-semibold transition ${tone} ${className}`;
}

export function Brand({ className = '' }) {
  return <span className={`text-xl font-bold tracking-tight text-[var(--text)] ${className}`}>Wordkontrol</span>;
}

export function Button({ variant = 'primary', className = '', type = 'button', children, ...props }) {
  return (
    <button type={type} className={buttonClass(variant, className)} {...props}>
      {children}
    </button>
  );
}

// label majburiy: ikonkani ekran o'quvchi dasturlar o'qiy olmaydi.
export function IconButton({ label, icon: Icon, className = '', ...props }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={`grid h-10 w-10 shrink-0 place-items-center rounded-[10px] text-[var(--muted)] transition hover:bg-[var(--panel-soft)] hover:text-[var(--text)] ${className}`}
      {...props}
    >
      <Icon size={18} aria-hidden="true" />
    </button>
  );
}

export function Field({ id, label, error, hint, ...props }) {
  const noteId = error || hint ? `${id}-note` : undefined;
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium text-[var(--text)]">
        {label}
      </label>
      <input
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={noteId}
        {...props}
        className={`${INPUT_CLASS} ${error ? 'border-[var(--danger)]' : 'border-[var(--border)]'}`}
      />
      {error || hint ? (
        <p id={noteId} className={`text-xs ${error ? 'text-[var(--danger)]' : 'text-[var(--muted)]'}`}>
          {error || hint}
        </p>
      ) : null}
    </div>
  );
}

export function SearchField({ label = 'Qidirish', className = '', ...props }) {
  return (
    <div className={`relative ${className}`}>
      <Search size={16} aria-hidden="true" className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--faint)]" />
      <input type="search" aria-label={label} placeholder={label} {...props} className={`${INPUT_CLASS} border-[var(--border)] !pl-9`} />
    </div>
  );
}

export function Select({ options, className = '', ...props }) {
  return (
    <div className={`relative ${className}`}>
      <select {...props} className={`${INPUT_CLASS} appearance-none border-[var(--border)] !pr-9`}>
        {options.map((option) => {
          const item = typeof option === 'string' ? { value: option, label: option } : option;
          return (
            <option key={item.value} value={item.value}>
              {item.label}
            </option>
          );
        })}
      </select>
      <ChevronDown size={16} aria-hidden="true" className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[var(--faint)]" />
    </div>
  );
}

export function SelectField({ id, label, options, ...props }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium text-[var(--text)]">
        {label}
      </label>
      <Select id={id} options={options} {...props} />
    </div>
  );
}

export function Checkbox({ label, ...props }) {
  return (
    <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm">
      <input type="checkbox" className="h-4 w-4 accent-[var(--accent)]" {...props} />
      {label}
    </label>
  );
}

export function Toggle({ label, checked, onChange }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="inline-flex items-center gap-2.5 text-sm"
    >
      <span className={`flex h-6 w-10 rounded-full p-0.5 transition ${checked ? 'bg-[var(--accent)]' : 'bg-[var(--border)]'}`}>
        <span className={`h-5 w-5 rounded-full bg-[var(--on-accent)] transition ${checked ? 'translate-x-4' : ''}`} />
      </span>
      {label}
    </button>
  );
}

export function Card({ title, action, className = '', children }) {
  return (
    <section className={`min-w-0 rounded-2xl border border-[var(--border)] bg-[var(--panel)] p-6 ${className}`}>
      {title ? (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-semibold">{title}</h2>
          {action}
        </div>
      ) : null}
      {children}
    </section>
  );
}

const BADGE_TONES = {
  neutral: 'bg-[var(--panel-soft)] text-[var(--muted)]',
  accent: 'bg-[var(--accent-soft)] text-[var(--text)]',
  ok: 'bg-[var(--ok-soft)] text-[var(--ok)]',
  danger: 'bg-[var(--danger-soft)] text-[var(--danger)]',
};

export function Badge({ tone = 'neutral', children }) {
  return (
    <span className={`inline-flex whitespace-nowrap rounded-md px-2 py-1 text-xs font-medium ${BADGE_TONES[tone]}`}>{children}</span>
  );
}

export function Avatar({ name }) {
  const letters = String(name || '?').split(' ').filter(Boolean).slice(0, 2).map((part) => part[0].toUpperCase()).join('');
  return (
    <span aria-hidden="true" className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[var(--accent-soft)] text-xs font-semibold text-[var(--text)]">
      {letters}
    </span>
  );
}

export function Tooltip({ text, children }) {
  return (
    <span className="group relative inline-flex">
      {children}
      <span
        role="tooltip"
        className="pointer-events-none absolute bottom-full left-1/2 z-20 mb-2 -translate-x-1/2 whitespace-nowrap rounded-md border border-[var(--border)] bg-[var(--panel-soft)] px-2 py-1 text-xs opacity-0 transition group-focus-within:opacity-100 group-hover:opacity-100"
      >
        {text}
      </span>
    </span>
  );
}

// Bitta tanlovli filtr. items: [{ value, label }]
export function Tabs({ label, items, value, onChange }) {
  return (
    <div role="group" aria-label={label} className="inline-flex rounded-[10px] border border-[var(--border)] bg-[var(--bg-2)] p-1">
      {items.map((item) => (
        <button
          key={item.value}
          type="button"
          aria-pressed={item.value === value}
          onClick={() => onChange(item.value)}
          className={`rounded-lg px-3 py-1.5 text-sm font-medium transition ${
            item.value === value ? 'bg-[var(--panel-soft)] text-[var(--text)]' : 'text-[var(--muted)] hover:text-[var(--text)]'
          }`}
        >
          {item.label}
        </button>
      ))}
    </div>
  );
}

// columns: [{ key, label, render?(row) }]. Tor ekranda jadvalning o'zi suriladi, sahifa emas.
export function Table({ columns, rows, rowKey = 'id' }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[560px] text-left text-sm">
        <thead>
          <tr className="border-b border-[var(--border)] text-xs text-[var(--faint)]">
            {columns.map((column) => (
              <th key={column.key} scope="col" className="py-3 pr-4 font-medium">
                {column.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row[rowKey]} className="border-b border-[var(--border)] transition last:border-0 hover:bg-[var(--panel-soft)]">
              {columns.map((column) => (
                <td key={column.key} className="py-3 pr-4">
                  {column.render ? column.render(row) : row[column.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function Pagination({ page, pages, onChange }) {
  if (pages <= 1) return null;
  return (
    <nav aria-label="Sahifalar" className="mt-4 flex items-center justify-end gap-2 text-sm text-[var(--muted)]">
      <IconButton label="Oldingi" icon={ChevronLeft} disabled={page === 1} onClick={() => onChange(page - 1)} />
      <span className="tabular-nums">
        {page} / {pages}
      </span>
      <IconButton label="Keyingi" icon={ChevronRight} disabled={page === pages} onClick={() => onChange(page + 1)} />
    </nav>
  );
}

export function EmptyState({ title, text, action }) {
  return (
    <div className="flex flex-col items-center px-4 py-12 text-center">
      <p className="text-lg font-semibold">{title}</p>
      {text ? <p className="mt-1 max-w-sm text-sm text-[var(--muted)]">{text}</p> : null}
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  );
}

// Brauzerning <dialog> elementi: Esc, fokus va orqa fon o'zi ishlaydi.
export function Modal({ open, title, onClose, children }) {
  const ref = useRef(null);
  const titleId = useId();
  useEffect(() => {
    const dialog = ref.current;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);
  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onClose={onClose}
      onClick={(event) => event.target === ref.current && onClose()}
      className="w-[calc(100%-32px)] max-w-md rounded-2xl border border-[var(--border)] bg-[var(--panel)] p-0 text-[var(--text)] backdrop:bg-black/70"
    >
      <div className="p-6">
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 id={titleId} className="text-lg font-semibold">
            {title}
          </h2>
          <IconButton label="Yopish" icon={X} onClick={onClose} />
        </div>
        {children}
      </div>
    </dialog>
  );
}

// Landing bo'limlari uchun umumiy sarlavha, oraliq va kenglik.
export function SectionShell({ id, title, children, className = '' }) {
  return (
    <section id={id} className={`scroll-mt-20 border-t border-[var(--border)] py-16 ${className}`}>
      <div className="mx-auto w-full max-w-[1280px] px-4 sm:px-8">
        {title ? <h2 className="text-[28px] font-semibold leading-tight tracking-tight">{title}</h2> : null}
        <div className="mt-8">{children}</div>
      </div>
    </section>
  );
}

// Hali tayyor bo'lmagan bo'limlar uchun bo'sh joy.
export function PageStub({ title, owner }) {
  return (
    <div className="rounded-2xl border border-dashed border-[var(--border)] bg-[var(--bg-2)]">
      <EmptyState title={title} text={`Tez orada. Bu qismni ${owner} qiladi.`} />
    </div>
  );
}
