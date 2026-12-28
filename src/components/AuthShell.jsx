import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { Brand } from './ui.jsx';

// Kirish sahifalari uchun umumiy karkas: o'rtada bitta forma.
export default function AuthShell({ title, subtitle, children, footer }) {
  return (
    <div className="flex min-h-screen flex-col bg-[var(--bg)]">
      <header className="flex h-16 items-center justify-between border-b border-[var(--border)] bg-[var(--bg-2)] px-4 sm:px-8">
        <Link to="/" aria-label="Wordkontrol bosh sahifa">
          <Brand />
        </Link>
        <Link to="/" className="flex items-center gap-2 text-sm text-[var(--muted)] transition hover:text-[var(--text)]">
          <ArrowLeft size={16} aria-hidden="true" />
          Bosh sahifa
        </Link>
      </header>
      <main className="flex flex-1 flex-col items-center justify-center px-4 py-10">
        <div className="w-full max-w-md">
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--panel)] p-6 sm:p-8">
            <h1 className="text-[28px] font-semibold leading-tight tracking-tight">{title}</h1>
            {subtitle ? <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">{subtitle}</p> : null}
            <div className="mt-6">{children}</div>
          </div>
          {footer ? <div className="mt-6 text-center text-sm text-[var(--muted)]">{footer}</div> : null}
        </div>
      </main>
    </div>
  );
}
