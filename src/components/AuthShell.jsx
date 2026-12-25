import { Link } from 'react-router-dom';
import { Brand, buttonClass } from './ui.jsx';

// Kirish sahifalari uchun umumiy karkas:
// chapda brend paneli, o'ngda forma kartasi. Telefonda faqat forma ko'rinadi.
export default function AuthShell({ title, subtitle, children, footer }) {
  return (
    <div className="min-h-screen bg-[var(--bg)] lg:grid lg:grid-cols-[0.9fr_1.1fr]">
      <aside className="hidden bg-[var(--accent)] p-10 text-[var(--on-accent)] lg:flex lg:flex-col lg:justify-between">
        <div>
          <Link to="/" aria-label="birga bosh sahifa">
            <Brand className="!text-[var(--on-accent)]" />
          </Link>
          <h2 className="mt-8 max-w-sm text-3xl font-extrabold leading-tight">
            Jamoangiz ishi bir joyda.
          </h2>
          <p className="mt-3 max-w-sm text-sm leading-relaxed opacity-85">
            Kim nima qilayapti, telefoningizda ko'rinadi.
          </p>
          <Link
            to="/kompaniya-ochish"
            className={buttonClass('soft', 'mt-6 !bg-white !text-[var(--accent)] hover:!bg-[var(--accent-soft)]')}
          >
            Kompaniya ochish
          </Link>
        </div>
        <p className="text-xs opacity-70">© 2026 birga · Kafedra jamoasi loyihasi</p>
      </aside>

      <main className="flex min-h-screen flex-col items-center justify-center px-5 py-10">
        <div className="w-full max-w-md">
          <div className="mb-5 flex items-center justify-between lg:hidden">
            <Link to="/" aria-label="birga bosh sahifa">
              <Brand />
            </Link>
            <Link to="/" className="text-sm text-[var(--muted)] hover:text-[var(--text)]">
              ← Bosh sahifa
            </Link>
          </div>
          <div className="hidden lg:block">
            <Link to="/" className="text-sm text-[var(--muted)] hover:text-[var(--text)]">
              ← Bosh sahifaga
            </Link>
          </div>
          <div className="mt-4 rounded-3xl border border-[var(--border)] bg-[var(--panel)] p-6 shadow-sm sm:p-8">
            <h1 className="text-2xl font-extrabold tracking-tight">{title}</h1>
            {subtitle ? <p className="mt-1 text-sm leading-relaxed text-[var(--muted)]">{subtitle}</p> : null}
            <div className="mt-6">{children}</div>
          </div>
          {footer ? <div className="mt-5 text-center text-sm text-[var(--muted)]">{footer}</div> : null}
        </div>
      </main>
    </div>
  );
}
