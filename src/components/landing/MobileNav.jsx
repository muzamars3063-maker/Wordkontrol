import { Link, useLocation } from 'react-router-dom';
import { House, LogIn, Plus } from 'lucide-react';

// Telefonda menyu pastda turadi.
const ITEMS = [
  { to: '/', label: 'Bosh', icon: House },
  { to: '/kirish', label: 'Kirish', icon: LogIn },
  { to: '/kompaniya-ochish', label: 'Ochish', icon: Plus },
];

export default function MobileNav() {
  const location = useLocation();

  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-30 border-t border-[var(--border)] bg-[var(--bg-2)] md:hidden"
      aria-label="Mobil pastki menyu"
    >
      <div className="mx-auto grid max-w-md grid-cols-3">
        {ITEMS.map((item) => {
          const active = location.pathname === item.to;
          const Icon = item.icon;
          return (
            <Link
              key={item.to}
              to={item.to}
              className={`flex flex-col items-center gap-0.5 py-2.5 text-xs font-medium transition ${
                active ? 'text-[var(--text)]' : 'text-[var(--faint)]'
              }`}
            >
              <Icon size={20} aria-hidden="true" />
              {item.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
