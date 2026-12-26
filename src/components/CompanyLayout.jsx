import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { Brand } from './ui.jsx';
import { ROLE_LABELS, useAuth } from '../lib/auth.jsx';

const DIRECTOR_LINKS = [
  { to: '/panel', label: 'Boshqaruv', end: true },
  { to: '/panel/doska', label: 'Doska' },
  { to: '/panel/jamoa', label: 'Jamoa' },
  { to: '/panel/reyting', label: 'Reyting' },
  { to: '/panel/obuna', label: 'Obuna va maqsadlar' },
];

const EMPLOYEE_LINKS = [
  { to: '/ish', label: 'Mening kunim', end: true },
  { to: '/ish/doska', label: 'Doska' },
  { to: '/ish/jamoa', label: 'Jamoa' },
  { to: '/ish/reyting', label: 'Reyting' },
];

// Direktor va xodim uchun umumiy ish maydoni karkasi.
export default function CompanyLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const links = user?.role === 'direktor' ? DIRECTOR_LINKS : EMPLOYEE_LINKS;

  async function handleLogout() {
    await logout();
    navigate('/kirish', { replace: true });
  }

  return (
    <div className="min-h-screen bg-[var(--bg)]">
      <header className="sticky top-0 z-30 border-b border-[var(--border)] bg-[var(--panel)]/95 backdrop-blur">
        <div className="mx-auto flex w-full max-w-6xl items-center gap-3 px-5 py-3">
          <Link to={links[0].to} className="flex items-center gap-2" aria-label="birga bosh sahifa">
            <Brand />
            {user?.companyName ? (
              <span className="hidden rounded-full bg-[var(--accent-soft)] px-2.5 py-0.5 text-xs font-semibold text-[var(--accent)] sm:inline-flex">
                {user.companyName}
              </span>
            ) : null}
          </Link>
          <div className="ml-auto flex items-center gap-3">
            <span className="hidden text-sm text-[var(--muted)] sm:inline">
              {user?.name} · {ROLE_LABELS[user?.role] ?? ''}
            </span>
            <button
              type="button"
              onClick={handleLogout}
              className="rounded-full border border-[var(--border)] bg-[var(--panel)] px-3 py-1.5 text-sm text-[var(--muted)] transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
            >
              Chiqish
            </button>
          </div>
        </div>
      </header>

      <div className="border-b border-[var(--border)] bg-[var(--panel)]">
        <nav
          className="mx-auto flex w-full max-w-6xl items-center gap-1 overflow-x-auto px-4 py-2"
          aria-label="Ish maydoni menyusi"
        >
          {links.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `shrink-0 rounded-full px-3 py-1.5 text-sm font-medium transition ${
                  isActive
                    ? 'bg-[var(--accent)] text-[var(--on-accent)]'
                    : 'text-[var(--muted)] hover:bg-[var(--panel-soft)] hover:text-[var(--text)]'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
      </div>

      <main className="mx-auto w-full max-w-6xl px-5 py-8">
        <Outlet />
      </main>
    </div>
  );
}
