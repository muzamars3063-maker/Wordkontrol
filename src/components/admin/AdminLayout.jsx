import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { Avatar, Badge, Brand, IconButton } from '../ui.jsx';
import { useAuth } from '../../lib/auth.jsx';

// Admin panel menyusi. Har bir bo'limning egasi alohida.
export const ADMIN_MENU = [
  { to: '/admin', label: 'Umumiy holat', owner: 'Muzaffar', group: 'workspace', end: true },
  { to: '/admin/shablonlar', label: 'Shablonlar', owner: 'Muhammadsoli', group: 'workspace' },
  { to: '/admin/vazifalar', label: 'Barcha vazifalar', owner: 'Azizbek', group: 'workspace' },
  { to: '/admin/ish-vaqtlari', label: 'Ish vaqtlari', owner: 'Asadbek', group: 'workspace' },
  { to: '/admin/foydalanuvchilar', label: 'Foydalanuvchilar', owner: 'Ibrohim', group: 'platform' },
  { to: '/admin/kompaniyalar', label: "Kompaniyalar va to'lovlar", owner: 'Mubina', group: 'platform' },
  { to: '/admin/ball-qoidalari', label: 'Ball qoidalari', owner: 'Kamronbek', group: 'platform' },
  { to: '/admin/elonlar', label: "E'lonlar va jurnal", owner: 'Ismatilla', group: 'platform' },
];

function MenuIcon({ to }) {
  const map = {
    '/admin': (
      <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
        <rect x="3" y="3" width="7" height="7" rx="1.5" />
        <rect x="14" y="3" width="7" height="7" rx="1.5" />
        <rect x="3" y="14" width="7" height="7" rx="1.5" />
        <rect x="14" y="14" width="7" height="7" rx="1.5" />
      </svg>
    ),
    '/admin/shablonlar': (
      <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
        <path d="M12 2L3 7l9 5 9-5-9-5z" />
        <path d="M3 17l9 5 9-5" />
        <path d="M3 12l9 5 9-5" />
      </svg>
    ),
    '/admin/vazifalar': (
      <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
        <path d="M9 11l3 3L22 4" />
        <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
      </svg>
    ),
    '/admin/ish-vaqtlari': (
      <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 2" />
      </svg>
    ),
    '/admin/foydalanuvchilar': (
      <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
      </svg>
    ),
    '/admin/kompaniyalar': (
      <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
        <rect x="2" y="7" width="20" height="14" rx="2" />
        <path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2" />
      </svg>
    ),
    '/admin/ball-qoidalari': (
      <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
        <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
      </svg>
    ),
    '/admin/elonlar': (
      <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
        <path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
        <path d="M13.73 21a2 2 0 0 1-3.46 0" />
      </svg>
    ),
  };
  return map[to] ?? <span className="h-2 w-2 rounded-full bg-current" />;
}

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  const workspaceMenu = ADMIN_MENU.filter((i) => i.group === 'workspace');
  const platformMenu = ADMIN_MENU.filter((i) => i.group === 'platform');

  async function handleLogout() {
    await logout();
    navigate('/kirish', { replace: true });
  }

  function renderAdminLink(item) {
    return (
      <NavLink
        key={item.to}
        to={item.to}
        end={item.end}
        title={`${item.label} — ${item.owner}`}
        onClick={() => setMobileOpen(false)}
        className={({ isActive }) =>
          `flex items-center gap-3 rounded-[10px] px-3 py-2 text-sm font-medium transition ${
            collapsed ? 'lg:justify-center lg:px-0' : ''
          } ${
            isActive
              ? 'border border-[var(--border)] bg-[var(--panel-soft)] text-[var(--text)] [&_svg]:text-[#818cf8]'
              : 'border border-transparent text-[var(--text-secondary)] hover:bg-[var(--panel-soft)]/70 hover:text-[var(--text)]'
          }`
        }
      >
        <MenuIcon to={item.to} />
        <span className={collapsed ? 'truncate lg:hidden' : 'truncate'}>{item.label}</span>
      </NavLink>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)]">
      <header className="sticky top-0 z-40 flex h-16 items-center gap-3 border-b border-[var(--border)] bg-[var(--bg-secondary)]/95 px-4 backdrop-blur sm:px-6">
        <IconButton
          label="Admin menyusini ochish"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="lg:hidden"
        >
          <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M4 6h16M4 12h16M4 18h16" strokeLinecap="round" />
          </svg>
        </IconButton>

        <Link to="/admin" className="shrink-0" aria-label="birga admin bosh sahifa">
          <Brand />
        </Link>

        <nav className="ml-4 hidden items-center gap-1 md:flex" aria-label="Tezkor havolalar">
          <NavLink
            to="/admin"
            end
            className={({ isActive }) =>
              `rounded-[10px] px-3.5 py-2 text-sm font-medium transition ${
                isActive
                  ? 'border border-[var(--border)] bg-[var(--panel-soft)] text-[var(--text)]'
                  : 'border border-transparent text-[var(--text-secondary)] hover:text-[var(--text)]'
              }`
            }
          >
            Umumiy
          </NavLink>
          <NavLink
            to="/admin/shablonlar"
            className={({ isActive }) =>
              `rounded-[10px] px-3.5 py-2 text-sm font-medium transition ${
                isActive
                  ? 'border border-[var(--border)] bg-[var(--panel-soft)] text-[var(--text)]'
                  : 'border border-transparent text-[var(--text-secondary)] hover:text-[var(--text)]'
              }`
            }
          >
            Shablonlar
          </NavLink>
          <Link
            to="/vazifalar"
            className="rounded-[10px] border border-transparent px-3.5 py-2 text-sm font-medium text-[var(--text-secondary)] transition hover:text-[var(--text)]"
          >
            Doska
          </Link>
          <Link
            to="/vazifalar/royxat"
            className="rounded-[10px] border border-transparent px-3.5 py-2 text-sm font-medium text-[var(--text-secondary)] transition hover:text-[var(--text)]"
          >
            Ro'yxat
          </Link>
        </nav>

        <div className="ml-auto flex items-center gap-2.5">
          <Badge variant="accent" className="hidden sm:inline-flex">
            Admin
          </Badge>
          <span className="hidden text-xs text-[var(--muted)] lg:inline">
            {user?.name} · {user?.email}
          </span>
          <Avatar name={user?.name || 'Admin'} />
        </div>
      </header>

      <div className="flex min-h-[calc(100vh-4rem)]">
        {mobileOpen ? (
          <div
            className="fixed inset-0 z-30 bg-black/70 lg:hidden"
            onClick={() => setMobileOpen(false)}
          />
        ) : null}

        <aside
          className={`fixed bottom-0 left-0 top-16 z-30 flex flex-col border-r border-[var(--border)] bg-[var(--bg-secondary)] p-3 transition-all duration-200 lg:sticky lg:top-16 lg:h-[calc(100vh-4rem)] lg:translate-x-0 ${
            collapsed ? 'w-60 lg:w-[72px]' : 'w-60'
          } ${mobileOpen ? 'translate-x-0' : '-translate-x-full'}`}
        >
          <div className="mb-3 hidden items-center justify-between px-2 lg:flex">
            <span className={collapsed ? 'hidden' : 'text-[12px] font-medium uppercase tracking-wider text-[var(--muted)]'}>
              Ish maydoni
            </span>
            <button
              type="button"
              onClick={() => setCollapsed((prev) => !prev)}
              aria-label={collapsed ? 'Yon menyuni kengaytirish' : "Yon menyuni yig'ish"}
              title={collapsed ? 'Kengaytirish' : "Yig'ish"}
              className="grid h-7 w-7 place-items-center rounded-[8px] border border-[var(--border)] bg-[var(--panel)] text-[var(--muted)] transition hover:bg-[var(--panel-soft)] hover:text-[var(--text)]"
            >
              <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="3" y="4" width="18" height="16" rx="2" />
                <path d="M9 4v16" />
              </svg>
            </button>
          </div>

          <div className="flex flex-1 flex-col gap-5 overflow-y-auto">
            <div>
              <p className="mb-2 px-3 text-[12px] font-medium uppercase tracking-wider text-[var(--muted)] lg:hidden">
                Ish maydoni
              </p>
              <nav className="flex flex-col gap-1" aria-label="Admin menyusi">
                {workspaceMenu.map(renderAdminLink)}
              </nav>
            </div>

            <div className="border-t border-[var(--border)] pt-4">
              <p
                className={`mb-2 px-3 text-[12px] font-medium uppercase tracking-wider text-[var(--muted)] ${
                  collapsed ? 'lg:hidden' : ''
                }`}
              >
                Platforma
              </p>
              <nav className="flex flex-col gap-1">{platformMenu.map(renderAdminLink)}</nav>
            </div>

            <div className="mt-auto border-t border-[var(--border)] pt-4">
              <p
                className={`mb-2 px-3 text-[12px] font-medium uppercase tracking-wider text-[var(--muted)] ${
                  collapsed ? 'lg:hidden' : ''
                }`}
              >
                Hisob
              </p>
              <Link
                to="/vazifalar"
                title="Vazifalar doskasi"
                className={`flex items-center gap-3 rounded-[10px] px-3 py-2 text-sm font-medium text-[var(--text-secondary)] transition hover:bg-[var(--panel-soft)] hover:text-[var(--text)] ${
                  collapsed ? 'lg:justify-center lg:px-0' : ''
                }`}
              >
                <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
                  <rect x="3" y="3" width="7" height="18" rx="1.5" />
                  <rect x="14" y="3" width="7" height="10" rx="1.5" />
                </svg>
                <span className={collapsed ? 'lg:hidden' : ''}>Vazifalar doskasi</span>
              </Link>
              <button
                type="button"
                title="Chiqish"
                onClick={handleLogout}
                className={`mt-1 flex w-full items-center gap-3 rounded-[10px] px-3 py-2 text-left text-sm font-medium text-[var(--text-secondary)] transition hover:bg-[#EF4444]/15 hover:text-[#f87171] ${
                  collapsed ? 'lg:justify-center lg:px-0' : ''
                }`}
              >
                <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
                  <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                  <polyline points="16 17 21 12 16 7" />
                  <line x1="21" y1="12" x2="9" y2="12" />
                </svg>
                <span className={collapsed ? 'lg:hidden' : ''}>Chiqish</span>
              </button>
            </div>
          </div>
        </aside>

        <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8">
          <div className="mx-auto w-full max-w-[1280px]">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
