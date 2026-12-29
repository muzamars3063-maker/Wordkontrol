import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Brand, buttonClass } from '../ui.jsx';

export const LANDING_NAV = [
  { href: '#muammo-va-yechim', label: 'Muammo' },
  { href: '#qanday-ishlaydi', label: 'Qanday ishlaydi' },
  { href: '#kimlar-uchun', label: 'Kimlar uchun' },
  { href: '#tariflar', label: 'Tariflar' },
  { href: '#savol-javob', label: 'Savol-javob' },
  { href: '#jamoa', label: 'Jamoa' },
];

// Yuqori menyu: hamma sahifalarga yo'l va "Kompaniya ochish" tugmasi.
export default function LandingHeader() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-30 border-b border-[var(--border)] bg-[var(--bg)]/90 backdrop-blur">
      <div className="mx-auto flex w-full max-w-[1280px] items-center gap-3 px-4 py-3.5 sm:px-8">
        <Link to="/" className="shrink-0" aria-label="birga bosh sahifa">
          <Brand />
        </Link>

        <nav className="ml-auto hidden items-center gap-1 lg:flex" aria-label="Asosiy menyu">
          {LANDING_NAV.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="rounded-full px-3 py-1.5 text-sm text-[var(--muted)] transition hover:bg-[var(--panel-soft)] hover:text-[var(--text)]"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-2 lg:ml-2">
          <Link
            to="/kirish"
            className="hidden rounded-full px-3 py-1.5 text-sm font-medium text-[var(--muted)] hover:text-[var(--text)] sm:inline-flex"
          >
            Kirish
          </Link>
          <Link
            to="/kompaniya-ochish"
            className={buttonClass('primary', 'hidden px-4 py-2 text-sm sm:inline-flex')}
          >
            Kompaniya ochish
          </Link>
          <button
            type="button"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--panel)] text-[var(--text)] lg:hidden"
            aria-label={open ? 'Menyuni yopish' : 'Menyuni ochish'}
            aria-expanded={open}
            onClick={() => setOpen((prev) => !prev)}
          >
            <span aria-hidden="true">{open ? '✕' : '☰'}</span>
          </button>
        </div>
      </div>

      {open ? (
        <nav className="border-t border-[var(--border)] bg-[var(--panel)] px-5 py-3 lg:hidden" aria-label="Mobil menyu">
          <div className="flex flex-col gap-1">
            {LANDING_NAV.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className="rounded-lg px-2 py-2 text-sm text-[var(--text)] hover:bg-[var(--panel-soft)]"
              >
                {item.label}
              </a>
            ))}
            <Link
              to="/kirish"
              onClick={() => setOpen(false)}
              className="rounded-lg px-2 py-2 text-sm font-semibold text-[var(--accent)]"
            >
              Kirish
            </Link>
            <Link
              to="/kompaniya-ochish"
              onClick={() => setOpen(false)}
              className={buttonClass('primary', 'mt-2')}
            >
              Kompaniya ochish
            </Link>
          </div>
        </nav>
      ) : null}
    </header>
  );
}
