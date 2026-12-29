import { useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { Avatar, Brand, IconButton } from '../ui.jsx';
import { ROLE_LABELS, homeForRole, useAuth } from '../../lib/auth.jsx';

function SidebarIcon({ name, active }) {
  const cls = `h-4 w-4 shrink-0 ${active ? 'text-[#818cf8]' : 'text-[var(--muted)]'}`;
  switch (name) {
    case 'board':
      return (
        <svg className={cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
          <rect x="3" y="3" width="7" height="18" rx="1.5" />
          <rect x="14" y="3" width="7" height="10" rx="1.5" />
        </svg>
      );
    case 'list':
      return (
        <svg className={cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
          <path d="M8 6h13M8 12h13M8 18h13" strokeLinecap="round" />
          <circle cx="4" cy="6" r="1" fill="currentColor" />
          <circle cx="4" cy="12" r="1" fill="currentColor" />
          <circle cx="4" cy="18" r="1" fill="currentColor" />
        </svg>
      );
    case 'templates':
      return (
        <svg className={cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
          <path d="M12 2L3 7l9 5 9-5-9-5z" />
          <path d="M3 17l9 5 9-5" />
          <path d="M3 12l9 5 9-5" />
        </svg>
      );
    case 'overview':
      return (
        <svg className={cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
          <rect x="3" y="3" width="7" height="7" rx="1.5" />
          <rect x="14" y="3" width="7" height="7" rx="1.5" />
          <rect x="3" y="14" width="7" height="7" rx="1.5" />
          <rect x="14" y="14" width="7" height="7" rx="1.5" />
        </svg>
      );
    case 'team':
      return (
        <svg className={cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
          <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
          <circle cx="9" cy="7" r="4" />
          <path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
        </svg>
      );
    case 'home':
      return (
        <svg className={cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
          <path d="M3 9.5L12 3l9 6.5V20a1 1 0 0 1-1 1h-5.5v-6.5h-5V21H4a1 1 0 0 1-1-1V9.5z" />
        </svg>
      );
    case 'panel':
      return (
        <svg className={cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
          <rect x="3" y="4" width="18" height="16" rx="2" />
          <path d="M9 4v16" />
        </svg>
      );
    case 'logout':
      return (
        <svg className={cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
          <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
          <polyline points="16 17 21 12 16 7" />
          <line x1="21" y1="12" x2="9" y2="12" />
        </svg>
      );
    default:
      return <span className="h-2 w-2 rounded-full bg-[var(--muted)]" />;
  }
}

export default function TasksLayout({
  children,
  companies = [],
  companyId = '',
  onCompanyChange,
  firebaseReady = false,
  overdueCount = 0,
  searchValue = '',
  onSearchChange,
}) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  const homePath = user ? homeForRole(user.role) : '/';

  const topTabs = [
    { label: 'Doska', to: '/vazifalar', end: true },
    { label: "Ro'yxat", to: '/vazifalar/royxat' },
    ...(user?.role === 'admin' ? [{ label: 'Shablonlar', to: '/admin/shablonlar' }] : []),
    { label: 'Panel', to: homePath },
  ];

  const workspaceItems = [
    { label: 'Doska', to: '/vazifalar', icon: 'board', end: true },
    { label: "Ro'yxat", to: '/vazifalar/royxat', icon: 'list' },
    { label: 'Kunim', to: '/ish', icon: 'panel' },
  ];

  const platformItems = [
    ...(user?.role === 'admin'
      ? [
          { label: 'Umumiy holat', to: '/admin', icon: 'overview', end: true },
          { label: 'Shablonlar', to: '/admin/shablonlar', icon: 'templates' },
          { label: 'Barcha vazifalar', to: '/admin/vazifalar', icon: 'team' },
        ]
      : [{ label: 'Panel', to: homePath, icon: 'overview' }]),
    { label: 'Jamoa', to: '/#jamoa', icon: 'team', anchor: true },
  ];

  async function handleLogout() {
    await logout();
    navigate('/kirish', { replace: true });
  }

  function renderNavLink(item) {
    const active = item.anchor
      ? false
      : item.end
        ? location.pathname === item.to
        : location.pathname.startsWith(item.to);

    const cls = `flex items-center gap-3 rounded-[10px] px-3 py-2 text-sm font-medium transition ${
      collapsed ? 'lg:justify-center lg:px-0' : ''
    } ${
      active
        ? 'border border-[var(--border)] bg-[var(--panel-soft)] text-[var(--text)]'
        : 'border border-transparent text-[var(--text-secondary)] hover:bg-[var(--panel-soft)]/70 hover:text-[var(--text)]'
    }`;

    if (item.anchor) {
      return (
        <a
          key={item.label}
          href={item.to}
          title={item.label}
          onClick={() => setMobileOpen(false)}
          className={cls}
        >
          <SidebarIcon name={item.icon} active={false} />
          <span className={collapsed ? 'truncate lg:hidden' : 'truncate'}>{item.label}</span>
        </a>
      );
    }

    return (
      <NavLink
        key={item.label}
        to={item.to}
        end={item.end}
        title={item.label}
        onClick={() => setMobileOpen(false)}
        className={cls}
      >
        <SidebarIcon name={item.icon} active={active} />
        <span className={collapsed ? 'truncate lg:hidden' : 'truncate'}>{item.label}</span>
      </NavLink>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)]">
      {/* Header / Navbar */}
      <header className="sticky top-0 z-40 flex h-16 items-center gap-3 border-b border-[var(--border)] bg-[var(--bg-secondary)]/95 px-4 backdrop-blur sm:px-6">
        <IconButton
          label="Menyuni ochish"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="lg:hidden"
        >
          <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M4 6h16M4 12h16M4 18h16" strokeLinecap="round" />
          </svg>
        </IconButton>

        <Link to="/" className="shrink-0" aria-label="birga bosh sahifa">
          <Brand />
        </Link>

        <nav className="ml-4 hidden items-center gap-1 md:flex" aria-label="Yuqori menyu">
          {topTabs.map((tab) => (
            <NavLink
              key={tab.label}
              to={tab.to}
              end={tab.end}
              className={({ isActive }) =>
                `rounded-[10px] px-3.5 py-2 text-sm font-medium transition ${
                  isActive
                    ? 'border border-[var(--border)] bg-[var(--panel-soft)] text-[var(--text)]'
                    : 'border border-transparent text-[var(--text-secondary)] hover:text-[var(--text)]'
                }`
              }
            >
              {tab.label}
            </NavLink>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-2.5">
          {onSearchChange ? (
            <label className="relative hidden items-center sm:flex">
              <svg
                className="pointer-events-none absolute left-3 h-4 w-4 text-[var(--muted)]"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <circle cx="11" cy="11" r="7" />
                <path d="M21 21l-4.35-4.35" strokeLinecap="round" />
              </svg>
              <input
                type="search"
                value={searchValue}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Vazifa qidirish..."
                className="h-9 w-52 rounded-[10px] border border-[var(--border)] bg-[var(--panel)] pl-9 pr-3 text-sm text-[var(--text)] outline-none transition placeholder:text-[var(--muted)] focus:w-64 focus:border-[var(--accent)]"
              />
            </label>
          ) : null}

          <span
            className="hidden items-center gap-1.5 rounded-[10px] border border-[#22C55E]/30 bg-[#22C55E]/15 px-2.5 py-1.5 text-[12px] font-medium text-[#4ade80] xl:inline-flex"
            title={
              firebaseReady
                ? 'Firestore onSnapshot orqali jonli sinxronizatsiya'
                : 'Demo rejim: BroadcastChannel orqali tablar jonli yangilanadi'
            }
          >
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#22C55E]" />
            {firebaseReady ? 'Firestore' : 'Jonli'}
          </span>

          <Link
            to="/vazifalar/royxat"
            title={overdueCount > 0 ? `${overdueCount} ta kechikkan vazifa` : "Kechikkan vazifa yo'q"}
            className="relative grid h-9 w-9 place-items-center rounded-[10px] border border-[var(--border)] bg-[var(--panel)] text-[var(--text-secondary)] transition hover:border-[var(--accent)]/60 hover:bg-[var(--panel-soft)] hover:text-[var(--text)]"
          >
            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
              <path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
              <path d="M13.73 21a2 2 0 0 1-3.46 0" />
            </svg>
            {overdueCount > 0 ? (
              <span className="absolute -right-1 -top-1 grid h-4 min-w-[16px] place-items-center rounded-full bg-[var(--accent)] px-1 text-[10px] font-bold text-white">
                {overdueCount}
              </span>
            ) : null}
          </Link>

          {user ? <Avatar name={`${user.name} (${ROLE_LABELS[user.role]})`} /> : null}
        </div>
      </header>

      <div className="flex min-h-[calc(100vh-4rem)]">
        {mobileOpen ? (
          <div
            className="fixed inset-0 z-30 bg-black/70 lg:hidden"
            onClick={() => setMobileOpen(false)}
          />
        ) : null}

        {/* Collapsible Sidebar */}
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
              <nav className="flex flex-col gap-1">{workspaceItems.map(renderNavLink)}</nav>
            </div>

            <div className="border-t border-[var(--border)] pt-4">
              <p
                className={`mb-2 px-3 text-[12px] font-medium uppercase tracking-wider text-[var(--muted)] ${
                  collapsed ? 'lg:hidden' : ''
                }`}
              >
                Platforma
              </p>
              <nav className="flex flex-col gap-1">{platformItems.map(renderNavLink)}</nav>
            </div>

            {!collapsed && user?.role === 'admin' && companies.length > 0 ? (
              <div className="border-t border-[var(--border)] pt-4">
                <p className="mb-2 px-2 text-[12px] font-medium uppercase tracking-wider text-[var(--muted)]">
                  Kompaniya
                </p>
                <select
                  value={companyId}
                  onChange={(event) => onCompanyChange?.(event.target.value)}
                  className="w-full rounded-[10px] border border-[var(--border)] bg-[var(--panel)] px-3 py-2 text-xs font-medium text-[var(--text)] outline-none focus:border-[var(--accent)]"
                >
                  {companies.map((company) => (
                    <option key={company.id} value={company.id}>
                      {company.name}
                    </option>
                  ))}
                </select>
              </div>
            ) : !collapsed && user?.companyName ? (
              <div className="rounded-[12px] border border-[var(--border)] bg-[var(--panel)] p-3">
                <p className="text-[11px] font-medium uppercase tracking-wider text-[var(--muted)]">
                  Kompaniya
                </p>
                <p className="mt-0.5 truncate text-sm font-semibold text-[var(--text)]">
                  {user.companyName}
                </p>
              </div>
            ) : null}

            <div className="mt-auto border-t border-[var(--border)] pt-4">
              <p
                className={`mb-2 px-3 text-[12px] font-medium uppercase tracking-wider text-[var(--muted)] ${
                  collapsed ? 'lg:hidden' : ''
                }`}
              >
                Hisob
              </p>
              <Link
                to="/"
                title="Bosh sahifa"
                className={`flex items-center gap-3 rounded-[10px] px-3 py-2 text-sm font-medium text-[var(--text-secondary)] transition hover:bg-[var(--panel-soft)] hover:text-[var(--text)] ${
                  collapsed ? 'lg:justify-center lg:px-0' : ''
                }`}
              >
                <SidebarIcon name="home" active={false} />
                <span className={collapsed ? 'lg:hidden' : ''}>Bosh sahifa</span>
              </Link>
              {user ? (
                <button
                  type="button"
                  title="Chiqish"
                  onClick={handleLogout}
                  className={`mt-1 flex w-full items-center gap-3 rounded-[10px] px-3 py-2 text-left text-sm font-medium text-[var(--text-secondary)] transition hover:bg-[#EF4444]/15 hover:text-[#f87171] ${
                    collapsed ? 'lg:justify-center lg:px-0' : ''
                  }`}
                >
                  <SidebarIcon name="logout" active={false} />
                  <span className={collapsed ? 'lg:hidden' : ''}>Chiqish</span>
                </button>
              ) : null}
            </div>
          </div>
        </aside>

        {/* Main Content (max-w 1280px, 32px desktop padding) */}
        <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8">
          <div className="mx-auto w-full max-w-[1280px]">{children}</div>
        </main>
      </div>
    </div>
  );
}
