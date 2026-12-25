import { Link, useLocation } from 'react-router-dom';

// Telefonda menyu pastda turadi.
const ITEMS = [
  { to: '/', label: 'Bosh', icon: '⌂' },
  { to: '/kirish', label: 'Kirish', icon: '→' },
  { to: '/kompaniya-ochish', label: 'Ochish', icon: '+' },
];

export default function MobileNav() {
  const location = useLocation();

  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-30 border-t border-[var(--border)] bg-[var(--panel)]/95 backdrop-blur md:hidden"
      aria-label="Mobil pastki menyu"
    >
      <div className="mx-auto grid max-w-md grid-cols-3">
        {ITEMS.map((item) => {
          const active = location.pathname === item.to;
          const isAccent = item.to === '/kompaniya-ochish';
          return (
            <Link
              key={item.to}
              to={item.to}
              className={`flex flex-col items-center gap-0.5 py-2.5 text-xs font-medium transition ${
                active || isAccent ? 'text-[var(--accent)]' : 'text-[var(--muted)]'
              }`}
            >
              <span aria-hidden="true" className="text-base leading-none">
                {item.icon}
              </span>
              {item.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
