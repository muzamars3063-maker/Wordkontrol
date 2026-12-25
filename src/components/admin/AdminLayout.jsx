import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { Brand } from '../ui.jsx';
import { useAuth } from '../../lib/auth.jsx';

// Admin panel menyusi. Har bir bo'limning egasi alohida.
export const ADMIN_MENU = [
  { to: '/admin', label: 'Umumiy holat', owner: 'Muzaffar', end: true },
  { to: '/admin/shablonlar', label: 'Shablonlar', owner: 'Muhammadsoli' },
  { to: '/admin/vazifalar', label: 'Barcha vazifalar', owner: 'Azizbek' },
  { to: '/admin/ish-vaqtlari', label: 'Ish vaqtlari', owner: 'Asadbek' },
  { to: '/admin/foydalanuvchilar', label: 'Foydalanuvchilar', owner: 'Ibrohim' },
  { to: '/admin/kompaniyalar', label: "Kompaniyalar va to'lovlar", owner: 'Mubina' },
  { to: '/admin/ball-qoidalari', label: 'Ball qoidalari', owner: 'Kamronbek' },
  { to: '/admin/elonlar', label: "E'lonlar va jurnal", owner: 'Ismatilla' },
];

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    navigate('/kirish', { replace: true });
  }

  return (
    <div className="min-h-screen bg-[var(--bg)]">
      <header className="sticky top-0 z-30 border-b border-[var(--border)] bg-[var(--panel)]/95 backdrop-blur">
        <div className="mx-auto flex w-full max-w-7xl items-center gap-3 px-5 py-3">
          <Link to="/admin" className="flex items-center gap-2" aria-label="birga admin bosh sahifa">
            <Brand />
            <span className="rounded-full bg-[var(--accent-soft)] px-2 py-0.5 text-xs font-bold text-[var(--accent)]">
              Admin
            </span>
          </Link>
          <div className="ml-auto flex items-center gap-3">
            <span className="hidden text-sm text-[var(--muted)] sm:inline">
              {user?.name} · {user?.email}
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
          className="mx-auto flex w-full max-w-7xl items-center gap-1 overflow-x-auto px-4 py-2"
          aria-label="Admin panel menyusi"
        >
          {ADMIN_MENU.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              title={`Bo'lim egasi: ${item.owner}`}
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

      <main className="mx-auto w-full max-w-7xl px-5 py-8">
        <Outlet />
      </main>
    </div>
  );
}
