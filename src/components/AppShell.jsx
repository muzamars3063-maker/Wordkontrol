// Ilova karkasi: header va yon menyu. Admin panel ham, ish maydoni ham shundan foydalanadi.
import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { Bell, LogOut, Menu, PanelLeftClose, PanelLeftOpen, X } from 'lucide-react';
import { Avatar, Brand, IconButton, SearchField } from './ui.jsx';
import { ROLE_LABELS, homeForRole, useAuth } from '../lib/auth.jsx';
import { formatDateTime } from '../lib/data.js';
import { useCollection } from '../lib/store.js';

const COLLAPSED_KEY = 'wordkontrol:sidebar';

function readCollapsed() {
  try {
    return localStorage.getItem(COLLAPSED_KEY) === '1';
  } catch {
    return false;
  }
}

function SidebarLink({ item, collapsed, onClick }) {
  const Icon = item.icon;
  return (
    <NavLink
      to={item.to}
      end={item.end}
      onClick={onClick}
      title={collapsed ? item.label : undefined}
      className={({ isActive }) =>
        `flex h-10 items-center gap-3 rounded-[10px] px-3 text-sm font-medium transition ${
          isActive
            ? 'bg-[var(--accent-soft)] text-[var(--text)]'
            : 'text-[var(--muted)] hover:bg-[var(--panel-soft)] hover:text-[var(--text)]'
        }`
      }
    >
      <Icon size={18} aria-hidden="true" className="shrink-0" />
      <span className={collapsed ? 'sr-only' : 'truncate'}>{item.label}</span>
    </NavLink>
  );
}

function SidebarNav({ groups, collapsed = false, onNavigate }) {
  return (
    <nav aria-label="Asosiy menyu" className="flex flex-col">
      {groups.map((group, index) => (
        <div key={group.title} className={index ? 'mt-4 border-t border-[var(--border)] pt-4' : ''}>
          <p className={collapsed ? 'sr-only' : 'mb-2 px-3 text-xs font-medium text-[var(--faint)]'}>{group.title}</p>
          <div className="flex flex-col gap-1">
            {group.items.map((item) => (
              <SidebarLink key={item.to} item={item} collapsed={collapsed} onClick={onNavigate} />
            ))}
          </div>
        </div>
      ))}
    </nav>
  );
}

// Qo'ng'iroqcha: jurnaldagi oxirgi yozuvlar.
function Notifications() {
  const { items } = useCollection('journals');
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const latest = [...items].sort((a, b) => (Date.parse(b.createdAt) || 0) - (Date.parse(a.createdAt) || 0)).slice(0, 5);

  useEffect(() => {
    if (!open) return undefined;
    const close = (event) => {
      if (event.key === 'Escape' || (event.type === 'pointerdown' && !ref.current?.contains(event.target))) setOpen(false);
    };
    document.addEventListener('pointerdown', close);
    document.addEventListener('keydown', close);
    return () => {
      document.removeEventListener('pointerdown', close);
      document.removeEventListener('keydown', close);
    };
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <IconButton label="Oxirgi harakatlar" icon={Bell} aria-expanded={open} onClick={() => setOpen((value) => !value)} />
      {open ? (
        <div className="fixed inset-x-4 top-16 z-40 rounded-2xl border border-[var(--border)] bg-[var(--panel-soft)] p-4 sm:absolute sm:inset-x-auto sm:right-0 sm:top-12 sm:w-80">
          <p className="text-sm font-semibold">Oxirgi harakatlar</p>
          {latest.length === 0 ? (
            <p className="mt-2 text-sm text-[var(--muted)]">Hozircha yangilik yo'q.</p>
          ) : (
            <ul className="mt-2 divide-y divide-[var(--border)]">
              {latest.map((item) => (
                <li key={item.id} className="py-2.5 text-sm">
                  <p className="break-words">
                    {item.actorName}: {item.detail}
                  </p>
                  <p className="mt-0.5 text-xs text-[var(--faint)]">{formatDateTime(item.createdAt)}</p>
                </li>
              ))}
            </ul>
          )}
        </div>
      ) : null}
    </div>
  );
}

// groups: [{ title, items: [{ to, label, icon, end?, short? }] }]
// search: { placeholder, onSearch }. notifications: jurnalni o'qiy oladigan rollar uchun.
// sideOnly: band telefondagi pastki menyuda chiqmaydi.
// bottomNav: telefonda menyu pastda turadi (6 tagacha band).
export default function AppShell({ groups, tag, search, notifications = false, bottomNav = false }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(readCollapsed);
  const [drawer, setDrawer] = useState(false);
  const items = groups.flatMap((group) => group.items).filter((item) => !item.sideOnly);
  const showBottom = bottomNav && items.length > 1;

  useEffect(() => setDrawer(false), [location.pathname]);

  function toggleCollapsed() {
    const next = !collapsed;
    setCollapsed(next);
    try {
      localStorage.setItem(COLLAPSED_KEY, next ? '1' : '0');
    } catch {
      // saqlanmasa ham joriy oynada ishlaydi
    }
  }

  async function handleLogout() {
    await logout();
    navigate('/kirish', { replace: true });
  }

  return (
    <div className="min-h-screen bg-[var(--bg)]">
      <header className="sticky top-0 z-30 flex h-16 items-center gap-2 border-b border-[var(--border)] bg-[var(--bg-2)] px-4 sm:gap-3 lg:px-6">
        {bottomNav ? null : (
          <IconButton
            label={drawer ? 'Menyuni yopish' : 'Menyuni ochish'}
            icon={drawer ? X : Menu}
            aria-expanded={drawer}
            className="-ml-2 md:hidden"
            onClick={() => setDrawer((value) => !value)}
          />
        )}
        <Link to={homeForRole(user.role)} className="flex min-w-0 items-center gap-2.5">
          <Brand />
          {tag ? (
            <span className="truncate rounded-md bg-[var(--panel-soft)] px-2 py-1 text-xs font-medium text-[var(--muted)]">{tag}</span>
          ) : null}
        </Link>
        {search ? (
          <form
            role="search"
            className="ml-6 hidden w-full max-w-sm md:block"
            onSubmit={(event) => {
              event.preventDefault();
              search.onSearch(new FormData(event.currentTarget).get('q').trim());
            }}
          >
            <SearchField name="q" label={search.placeholder} />
          </form>
        ) : null}
        <div className="ml-auto flex shrink-0 items-center gap-1 sm:gap-2">
          {notifications ? <Notifications /> : null}
          <Avatar name={user.name} />
          <div className="hidden max-w-[160px] lg:block">
            <p className="truncate text-sm font-medium">{user.name}</p>
            <p className="text-xs text-[var(--faint)]">{ROLE_LABELS[user.role]}</p>
          </div>
          <IconButton label="Chiqish" icon={LogOut} onClick={handleLogout} />
        </div>
      </header>

      <div className="flex">
        <aside
          className={`sticky top-16 hidden h-[calc(100vh-64px)] shrink-0 flex-col justify-between overflow-y-auto border-r border-[var(--border)] bg-[var(--bg-2)] p-3 transition-[width] md:flex ${
            collapsed ? 'w-[68px]' : 'w-[68px] lg:w-60'
          }`}
        >
          <div className="hidden lg:block">
            <SidebarNav groups={groups} collapsed={collapsed} />
          </div>
          {/* Planshetda menyu doim ixcham */}
          <div className="lg:hidden">
            <SidebarNav groups={groups} collapsed />
          </div>
          <IconButton
            label={collapsed ? 'Menyuni kengaytirish' : "Menyuni yig'ish"}
            icon={collapsed ? PanelLeftOpen : PanelLeftClose}
            className="mt-4 hidden lg:grid"
            onClick={toggleCollapsed}
          />
        </aside>

        <main className={`mx-auto w-full min-w-0 max-w-[1280px] px-4 py-8 sm:px-8 ${showBottom ? 'pb-28 md:pb-8' : ''}`}>
          <Outlet />
        </main>
      </div>

      {drawer ? (
        <div className="fixed inset-x-0 bottom-0 top-16 z-20 overflow-y-auto bg-[var(--bg-2)] p-4 md:hidden">
          <SidebarNav groups={groups} onNavigate={() => setDrawer(false)} />
        </div>
      ) : null}

      {showBottom ? (
        <nav
          aria-label="Telefon menyusi"
          className="fixed inset-x-0 bottom-0 z-30 flex border-t border-[var(--border)] bg-[var(--bg-2)] pb-[env(safe-area-inset-bottom)] md:hidden"
        >
          {items.map(({ to, end, label, short, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex min-w-0 flex-1 flex-col items-center gap-1 py-2.5 text-[11px] font-medium ${
                  isActive ? 'text-[var(--text)]' : 'text-[var(--faint)]'
                }`
              }
            >
              <Icon size={20} aria-hidden="true" />
              {short ?? label}
            </NavLink>
          ))}
        </nav>
      ) : null}
    </div>
  );
}
