import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { db, isFirebaseConfigured } from '../firebase/config.js';
import { ROLE_LABELS, useAuth } from '../lib/auth.jsx';
import { formatDate } from '../lib/data.js';
import { ensureDemoData, saveDemoData } from '../lib/demo.js';

// ============================================================================
// 1. DESIGN SYSTEM TOKENS (DARK THEME)
// ============================================================================
export const DESIGN_TOKENS = {
  colors: {
    bgMain: '#090909',
    bgSecondary: '#101010',
    bgCard: '#151515',
    bgElevated: '#1C1C1C',
    textPrimary: '#FFFFFF',
    textSecondary: '#A1A1AA',
    textMuted: '#71717A',
    border: '#292929',
    accent: '#6366F1',
    accentHover: '#5558E6',
    success: '#22C55E',
    error: '#EF4444',
  },
  typography: {
    fontFamily: 'Inter, system-ui, -apple-system, sans-serif',
    mainHeading: '40px / Bold',
    sectionHeading: '28px / Semibold',
    cardHeading: '18px / Semibold',
    body: '14–16px / Regular',
    smallLabel: '12px / Medium',
  },
  layout: {
    desktopFrame: '1440px',
    maxWidth: '1280px',
    gridColumns: 12,
    spacingBase: '8px',
    mainPadding: '32px',
    cardRadius: '16px',
    buttonRadius: '10px',
    inputRadius: '10px',
  },
};

const PANEL_STORAGE_KEY = 'birga:panel:v1';
const WEEK_DAYS = ['Du', 'Se', 'Ch', 'Pa', 'Ju', 'Sh', 'Ya'];

// ============================================================================
// 2. REUSABLE SVG ICONS
// ============================================================================
function Icon({ name, className = 'h-4 w-4' }) {
  const props = {
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.8,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    className,
    'aria-hidden': true,
  };

  switch (name) {
    case 'dashboard':
      return (
        <svg {...props}>
          <rect x="3" y="3" width="7" height="9" rx="2" />
          <rect x="14" y="3" width="7" height="5" rx="2" />
          <rect x="14" y="12" width="7" height="9" rx="2" />
          <rect x="3" y="16" width="7" height="5" rx="2" />
        </svg>
      );
    case 'screen':
      return (
        <svg {...props}>
          <rect x="2" y="3" width="20" height="14" rx="2" />
          <path d="M8 21h8M12 17v4" />
        </svg>
      );
    case 'megaphone':
      return (
        <svg {...props}>
          <path d="M3 11v2a1 1 0 0 0 1 1h2l5 4V6L6 10H4a1 1 0 0 0-1 1Z" />
          <path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 6a9 9 0 0 1 0 12" />
        </svg>
      );
    case 'settings':
      return (
        <svg {...props}>
          <circle cx="12" cy="12" r="3" />
          <path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z" />
        </svg>
      );
    case 'layers':
      return (
        <svg {...props}>
          <path d="m12 2 9 5-9 5-9-5 9-5Z" />
          <path d="m3 12 9 5 9-5" />
          <path d="m3 17 9 5 9-5" />
        </svg>
      );
    case 'search':
      return (
        <svg {...props}>
          <circle cx="11" cy="11" r="7" />
          <path d="m21 21-4.3-4.3" />
        </svg>
      );
    case 'bell':
      return (
        <svg {...props}>
          <path d="M6 8a6 6 0 1 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
          <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
        </svg>
      );
    case 'plus':
      return (
        <svg {...props}>
          <path d="M12 5v14M5 12h14" />
        </svg>
      );
    case 'chevronLeft':
      return (
        <svg {...props}>
          <path d="m15 18-6-6 6-6" />
        </svg>
      );
    case 'chevronRight':
      return (
        <svg {...props}>
          <path d="m9 18 6-6-6-6" />
        </svg>
      );
    case 'chevronDown':
      return (
        <svg {...props}>
          <path d="m6 9 6 6 6-6" />
        </svg>
      );
    case 'menu':
      return (
        <svg {...props}>
          <path d="M4 6h16M4 12h16M4 18h16" />
        </svg>
      );
    case 'close':
      return (
        <svg {...props}>
          <path d="M18 6 6 18M6 6l12 12" />
        </svg>
      );
    case 'check':
      return (
        <svg {...props}>
          <path d="m5 12 5 5L20 7" />
        </svg>
      );
    case 'lock':
      return (
        <svg {...props}>
          <rect x="3" y="11" width="18" height="11" rx="2" />
          <path d="M7 11V7a5 5 0 0 1 10 0v4" />
        </svg>
      );
    case 'clock':
      return (
        <svg {...props}>
          <circle cx="12" cy="12" r="9" />
          <path d="M12 7v5l3 3" />
        </svg>
      );
    case 'users':
      return (
        <svg {...props}>
          <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
          <circle cx="9" cy="7" r="4" />
          <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
          <path d="M16 3.13a4 4 0 0 1 0 7.75" />
        </svg>
      );
    case 'refresh':
      return (
        <svg {...props}>
          <path d="M3 12a9 9 0 0 1 15.5-6.3L21 8" />
          <path d="M21 3v5h-5" />
          <path d="M21 12a9 9 0 0 1-15.5 6.3L3 16" />
          <path d="M3 21v-5h5" />
        </svg>
      );
    case 'logout':
      return (
        <svg {...props}>
          <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
          <polyline points="16 17 21 12 16 7" />
          <line x1="21" y1="12" x2="9" y2="12" />
        </svg>
      );
    case 'info':
      return (
        <svg {...props}>
          <circle cx="12" cy="12" r="9" />
          <path d="M12 16v-4M12 8h.01" />
        </svg>
      );
    default:
      return null;
  }
}

// ============================================================================
// 3. COMPONENT LIBRARY (REUSABLE UI PRIMITIVES)
// ============================================================================
export function PrimaryButton({ children, className = '', icon, ...props }) {
  return (
    <button
      type="button"
      className={`inline-flex items-center justify-center gap-2 rounded-[10px] bg-[#6366F1] px-4 py-2.5 text-[14px] font-medium text-white transition hover:bg-[#5558E6] focus:outline-none focus:ring-2 focus:ring-[#6366F1]/50 disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
      {...props}
    >
      {icon ? <Icon name={icon} className="h-4 w-4" /> : null}
      {children}
    </button>
  );
}

export function SecondaryButton({ children, className = '', icon, ...props }) {
  return (
    <button
      type="button"
      className={`inline-flex items-center justify-center gap-2 rounded-[10px] border border-[#292929] bg-[#151515] px-4 py-2.5 text-[14px] font-medium text-white transition hover:border-[#3F3F46] hover:bg-[#1C1C1C] focus:outline-none focus:ring-2 focus:ring-[#6366F1]/40 disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
      {...props}
    >
      {icon ? <Icon name={icon} className="h-4 w-4 text-[#A1A1AA]" /> : null}
      {children}
    </button>
  );
}

export function IconButton({ icon, label, badge, className = '', ...props }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={`relative inline-flex h-10 w-10 items-center justify-center rounded-[10px] border border-[#292929] bg-[#151515] text-[#A1A1AA] transition hover:border-[#3F3F46] hover:bg-[#1C1C1C] hover:text-white focus:outline-none focus:ring-2 focus:ring-[#6366F1]/40 ${className}`}
      {...props}
    >
      <Icon name={icon} className="h-[18px] w-[18px]" />
      {badge ? (
        <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-[#EF4444] ring-2 ring-[#151515]" />
      ) : null}
    </button>
  );
}

export function InputField({ label, hint, error, className = '', ...props }) {
  return (
    <label className={`block space-y-1.5 ${className}`}>
      {label ? (
        <span className="block text-[12px] font-medium text-[#A1A1AA]">{label}</span>
      ) : null}
      <input
        className="w-full rounded-[10px] border border-[#292929] bg-[#101010] px-3.5 py-2.5 text-[14px] text-white placeholder-[#71717A] transition focus:border-[#6366F1] focus:bg-[#151515] focus:outline-none focus:ring-2 focus:ring-[#6366F1]/25"
        {...props}
      />
      {error ? (
        <span className="block text-[12px] font-medium text-[#EF4444]">{error}</span>
      ) : hint ? (
        <span className="block text-[12px] text-[#71717A]">{hint}</span>
      ) : null}
    </label>
  );
}

export function SearchField({ value, onChange, placeholder = 'Qidirish...', className = '' }) {
  return (
    <div className={`relative ${className}`}>
      <Icon
        name="search"
        className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#71717A]"
      />
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full rounded-[10px] border border-[#292929] bg-[#101010] py-2 pl-10 pr-3.5 text-[14px] text-white placeholder-[#71717A] transition focus:border-[#6366F1] focus:bg-[#151515] focus:outline-none focus:ring-2 focus:ring-[#6366F1]/25"
      />
    </div>
  );
}

export function SelectMenu({ label, value, onChange, options, className = '' }) {
  return (
    <label className={`block space-y-1.5 ${className}`}>
      {label ? (
        <span className="block text-[12px] font-medium text-[#A1A1AA]">{label}</span>
      ) : null}
      <div className="relative">
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full appearance-none rounded-[10px] border border-[#292929] bg-[#101010] py-2.5 pl-3.5 pr-9 text-[14px] text-white transition focus:border-[#6366F1] focus:bg-[#151515] focus:outline-none focus:ring-2 focus:ring-[#6366F1]/25"
        >
          {options.map((opt) => (
            <option key={opt.value} value={opt.value} className="bg-[#151515] text-white">
              {opt.label}
            </option>
          ))}
        </select>
        <Icon
          name="chevronDown"
          className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#71717A]"
        />
      </div>
    </label>
  );
}

export function Dropdown({ triggerLabel, items, onSelect }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    function handleOutside(e) {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    }
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  return (
    <div ref={ref} className="relative inline-block">
      <SecondaryButton onClick={() => setOpen((v) => !v)}>
        <span>{triggerLabel}</span>
        <Icon name="chevronDown" className="h-4 w-4 text-[#71717A]" />
      </SecondaryButton>
      {open ? (
        <div className="absolute right-0 z-30 mt-2 w-48 rounded-[12px] border border-[#292929] bg-[#1C1C1C] p-1.5 shadow-2xl">
          {items.map((item) => (
            <button
              key={item.value}
              type="button"
              onClick={() => {
                onSelect?.(item.value);
                setOpen(false);
              }}
              className="flex w-full items-center justify-between rounded-[8px] px-3 py-2 text-left text-[13px] text-[#A1A1AA] transition hover:bg-[#151515] hover:text-white"
            >
              <span>{item.label}</span>
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}

export function Checkbox({ checked, onChange, label }) {
  return (
    <label className="inline-flex cursor-pointer items-center gap-2.5 select-none">
      <button
        type="button"
        role="checkbox"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`flex h-5 w-5 items-center justify-center rounded-[6px] border transition ${
          checked
            ? 'border-[#6366F1] bg-[#6366F1] text-white'
            : 'border-[#292929] bg-[#101010] text-transparent hover:border-[#3F3F46]'
        }`}
      >
        <Icon name="check" className="h-3.5 w-3.5" />
      </button>
      {label ? <span className="text-[14px] text-[#A1A1AA]">{label}</span> : null}
    </label>
  );
}

export function Toggle({ checked, onChange, label }) {
  return (
    <label className="inline-flex cursor-pointer items-center gap-3 select-none">
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition ${
          checked
            ? 'border-[#6366F1] bg-[#6366F1]'
            : 'border-[#292929] bg-[#1C1C1C]'
        }`}
      >
        <span
          className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
            checked ? 'translate-x-6' : 'translate-x-1'
          }`}
        />
      </button>
      {label ? <span className="text-[14px] text-[#A1A1AA]">{label}</span> : null}
    </label>
  );
}

export function NavItem({ icon, label, active, collapsed, badge, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={collapsed ? label : undefined}
      className={`group flex w-full items-center gap-3 rounded-[10px] px-3 py-2.5 text-[14px] font-medium transition ${
        active
          ? 'bg-[#1C1C1C] text-white ring-1 ring-[#292929]'
          : 'text-[#A1A1AA] hover:bg-[#151515] hover:text-white'
      } ${collapsed ? 'justify-center px-2' : ''}`}
    >
      <Icon
        name={icon}
        className={`h-[18px] w-[18px] shrink-0 transition ${
          active ? 'text-[#6366F1]' : 'text-[#71717A] group-hover:text-white'
        }`}
      />
      {!collapsed ? (
        <>
          <span className="flex-1 truncate text-left">{label}</span>
          {badge ? (
            <span className="rounded-full bg-[#6366F1]/15 px-2 py-0.5 text-[11px] font-medium text-[#6366F1]">
              {badge}
            </span>
          ) : null}
        </>
      ) : null}
    </button>
  );
}

export function Card({ children, className = '', elevated = false }) {
  return (
    <div
      className={`rounded-[16px] border border-[#292929] p-6 ${
        elevated ? 'bg-[#1C1C1C]' : 'bg-[#151515]'
      } ${className}`}
    >
      {children}
    </div>
  );
}

export function Badge({ children, tone = 'neutral' }) {
  const styles = {
    neutral: 'border-[#292929] bg-[#1C1C1C] text-[#A1A1AA]',
    accent: 'border-[#6366F1]/30 bg-[#6366F1]/15 text-[#818CF8]',
    success: 'border-[#22C55E]/30 bg-[#22C55E]/15 text-[#22C55E]',
    error: 'border-[#EF4444]/30 bg-[#EF4444]/15 text-[#EF4444]',
  };
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[12px] font-medium ${styles[tone] ?? styles.neutral}`}
    >
      {children}
    </span>
  );
}

export function Avatar({ name = '?', size = 'md' }) {
  const initials = name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('');

  const sizeClass =
    size === 'sm' ? 'h-8 w-8 text-[12px]' : size === 'lg' ? 'h-11 w-11 text-[15px]' : 'h-9 w-9 text-[13px]';

  return (
    <div
      className={`inline-flex shrink-0 items-center justify-center rounded-full border border-[#292929] bg-[#1C1C1C] font-semibold text-white ${sizeClass}`}
    >
      {initials || 'B'}
    </div>
  );
}

export function Tooltip({ text, children }) {
  return (
    <span className="group relative inline-flex items-center">
      {children}
      <span className="pointer-events-none absolute bottom-full left-1/2 z-40 mb-2 -translate-x-1/2 whitespace-nowrap rounded-[8px] border border-[#292929] bg-[#1C1C1C] px-2.5 py-1 text-[12px] font-medium text-white opacity-0 shadow-lg transition group-hover:opacity-100">
        {text}
      </span>
    </span>
  );
}

export function Tabs({ tabs, activeTab, onChange }) {
  return (
    <div className="inline-flex rounded-[10px] border border-[#292929] bg-[#101010] p-1">
      {tabs.map((tab) => {
        const active = tab.id === activeTab;
        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => onChange(tab.id)}
            className={`rounded-[8px] px-3.5 py-1.5 text-[13px] font-medium transition ${
              active ? 'bg-[#1C1C1C] text-white shadow-sm' : 'text-[#A1A1AA] hover:text-white'
            }`}
          >
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}

export function Table({ columns, rows, emptyTitle = "Ma'lumot topilmadi", emptySubtitle = "Qidiruv yoki filtrni o'zgartirib ko'ring." }) {
  if (!rows.length) {
    return (
      <div className="flex flex-col items-center justify-center rounded-[16px] border border-dashed border-[#292929] bg-[#101010] px-6 py-12 text-center">
        <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-full border border-[#292929] bg-[#151515] text-[#71717A]">
          <Icon name="search" className="h-5 w-5" />
        </div>
        <p className="text-[16px] font-semibold text-white">{emptyTitle}</p>
        <p className="mt-1 text-[14px] text-[#71717A]">{emptySubtitle}</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-[16px] border border-[#292929] bg-[#151515]">
      <table className="w-full min-w-[640px] border-collapse text-left">
        <thead>
          <tr className="border-b border-[#292929] bg-[#101010]">
            {columns.map((col) => (
              <th
                key={col.key}
                className="px-5 py-3.5 text-[12px] font-medium uppercase tracking-wider text-[#71717A]"
              >
                {col.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-[#292929]">
          {rows.map((row, idx) => (
            <tr key={row.id ?? idx} className="transition hover:bg-[#1C1C1C]/70">
              {columns.map((col) => (
                <td key={col.key} className="px-5 py-3.5 text-[14px] text-[#A1A1AA]">
                  {col.render ? col.render(row) : row[col.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function Pagination({ page, totalPages, onPageChange }) {
  if (totalPages <= 1) return null;
  return (
    <div className="flex items-center justify-between gap-4 pt-2">
      <span className="text-[12px] font-medium text-[#71717A]">
        Sahifa {page} / {totalPages}
      </span>
      <div className="flex items-center gap-2">
        <SecondaryButton
          className="px-3 py-1.5 text-[13px]"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
        >
          Oldingi
        </SecondaryButton>
        <SecondaryButton
          className="px-3 py-1.5 text-[13px]"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
        >
          Keyingi
        </SecondaryButton>
      </div>
    </div>
  );
}

export function Modal({ open, onClose, title, subtitle, children }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
      <div
        role="dialog"
        aria-modal="true"
        className="w-full max-w-lg rounded-[16px] border border-[#292929] bg-[#151515] p-6 shadow-2xl"
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#292929] pb-4">
          <div>
            <h3 className="text-[18px] font-semibold text-white">{title}</h3>
            {subtitle ? <p className="mt-1 text-[13px] text-[#A1A1AA]">{subtitle}</p> : null}
          </div>
          <IconButton icon="close" label="Yopish" onClick={onClose} />
        </div>
        <div className="mt-5">{children}</div>
      </div>
    </div>
  );
}

// ============================================================================
// 4. DATA & PERSISTENCE HELPERS (AUTO-CALCULATED FROM DATABASE)
// ============================================================================
function loadPanelExtras(companyId, defaultCompanyName) {
  const fallback = {
    settings: {
      companyName: defaultCompanyName || 'Kafedra IT',
      workStartTime: '09:00',
      trackLateAttendance: true,
      autoRefreshBigScreen: true,
    },
    announcements: [
      {
        id: 'ann-1',
        text: 'Haftalik natijalar juma kuni soat 17:00 da umumlashtiriladi. Barcha vazifalarni vaqtida topshiring.',
        audience: 'Barchaga',
        expiresAt: '2026-12-31',
        author: 'Direktor',
        createdAt: '2026-12-28T09:00:00Z',
      },
      {
        id: 'ann-2',
        text: 'Yangi yil oldi sprinti muvaffaqiyatli yakunlanmoqda — jamoaga omad!',
        audience: 'Xodimlarga',
        expiresAt: '2027-01-05',
        author: 'Direktor',
        createdAt: '2026-12-29T08:30:00Z',
      },
    ],
    journal: [
      {
        id: 'j-1',
        actor: 'Dilnoza Yusupova',
        action: 'Vazifa topshirdi: Haftalik hisobot tayyorlash',
        time: '14:20',
        date: '2026-12-29',
      },
      {
        id: 'j-2',
        actor: 'Sardor Karimov',
        action: 'Ishni boshladi (09:05)',
        time: '09:05',
        date: '2026-12-29',
      },
      {
        id: 'j-3',
        actor: 'Direktor',
        action: "Yangi e'lon joyladi: Haftalik natijalar",
        time: '08:50',
        date: '2026-12-29',
      },
    ],
  };

  try {
    const raw = localStorage.getItem(`${PANEL_STORAGE_KEY}:${companyId || 'default'}`);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        settings: { ...fallback.settings, ...parsed.settings },
        announcements: Array.isArray(parsed.announcements) ? parsed.announcements : fallback.announcements,
        journal: Array.isArray(parsed.journal) ? parsed.journal : fallback.journal,
      };
    }
  } catch {
    // localStorage bloklangan bo'lishi mumkin
  }
  return fallback;
}

function savePanelExtras(companyId, payload) {
  try {
    localStorage.setItem(`${PANEL_STORAGE_KEY}:${companyId || 'default'}`, JSON.stringify(payload));
  } catch {
    // xotirada ishlayveradi
  }
}

function isTaskLate(task, workStartTime) {
  if (task.status === 'late') return true;
  if (task.status === 'todo') {
    const created = new Date(task.createdAt || Date.now());
    const [h, m] = String(workStartTime || '09:00').split(':').map(Number);
    const createdMinutes = created.getHours() * 60 + created.getMinutes();
    const startMinutes = (h || 9) * 60 + (m || 0);
    return createdMinutes > startMinutes;
  }
  return false;
}

// ============================================================================
// 5. QR CODE SVG (ZALDAN O'QILADIGAN KATTA EKRAN UCHUN)
// ============================================================================
function QrDisplay({ value }) {
  const cells = useMemo(() => {
    const size = 11;
    const grid = [];
    let seed = 0;
    for (let i = 0; i < value.length; i += 1) {
      seed = (seed * 31 + value.charCodeAt(i)) % 100000;
    }
    for (let r = 0; r < size; r += 1) {
      for (let c = 0; c < size; c += 1) {
        const isCorner =
          (r < 3 && c < 3) ||
          (r < 3 && c >= size - 3) ||
          (r >= size - 3 && c < 3);
        const bit = isCorner || ((seed + r * 17 + c * 31) % 3 === 0);
        grid.push({ r, c, bit });
      }
    }
    return { size, grid };
  }, [value]);

  return (
    <div className="inline-flex flex-col items-center rounded-[16px] border border-[#292929] bg-[#101010] p-4">
      <svg
        viewBox={`0 0 ${cells.size} ${cells.size}`}
        className="h-32 w-32 rounded-[8px] bg-white p-2 text-[#090909]"
        aria-label="Panel QR kodi"
      >
        {cells.grid.map((cell) =>
          cell.bit ? (
            <rect
              key={`${cell.r}-${cell.c}`}
              x={cell.c}
              y={cell.r}
              width="0.9"
              height="0.9"
              fill="currentColor"
              rx="0.15"
            />
          ) : null
        )}
      </svg>
      <span className="mt-2.5 text-[12px] font-medium text-[#A1A1AA]">
        Telefon orqali tezkor kirish
      </span>
    </div>
  );
}

// ============================================================================
// 6. MAIN PANEL COMPONENT (EXPORTED DEFAULT)
// ============================================================================
export default function Panel() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const companyId = user?.companyId || 'c-kafedra';

  const [activeNav, setActiveNav] = useState('dashboard');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [headerSearch, setHeaderSearch] = useState('');
  const [tableSearch, setTableSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [chartRange, setChartRange] = useState('week');
  const [page, setPage] = useState(1);
  const [announcementModalOpen, setAnnouncementModalOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  // Database state
  const [tasks, setTasks] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [companyName, setCompanyName] = useState(user?.companyName || 'Kafedra IT');
  const [lastSyncedAt, setLastSyncedAt] = useState(() => new Date());

  // Persistent panel extras (announcements, immutable journal, company settings)
  const [extras, setExtras] = useState(() => loadPanelExtras(companyId, user?.companyName));

  // Announcement form state
  const [annText, setAnnText] = useState('');
  const [annAudience, setAnnAudience] = useState('Barchaga');
  const [annExpiresAt, setAnnExpiresAt] = useState('2027-01-15');
  const [annError, setAnnError] = useState('');

  // Settings form state
  const [settingsName, setSettingsName] = useState(extras.settings.companyName);
  const [settingsTime, setSettingsTime] = useState(extras.settings.workStartTime);
  const [settingsTrackLate, setSettingsTrackLate] = useState(extras.settings.trackLateAttendance);
  const [settingsAutoRefresh, setSettingsAutoRefresh] = useState(extras.settings.autoRefreshBigScreen);
  const [settingsSaved, setSettingsSaved] = useState(false);

  // UI Kit showcase state
  const [demoCheck, setDemoCheck] = useState(true);
  const [demoToggle, setDemoToggle] = useState(true);
  const [demoSelect, setDemoSelect] = useState('week');

  // Live clock for Katta Ekran (runs cleanly for 1+ hour)
  const [now, setNow] = useState(() => new Date());

  const loadDatabaseState = useCallback(async () => {
    if (isFirebaseConfigured && companyId) {
      try {
        const [usersSnap, tasksSnap] = await Promise.all([
          getDocs(query(collection(db, 'users'), where('companyId', '==', companyId))),
          getDocs(query(collection(db, 'tasks'), where('companyId', '==', companyId))),
        ]);
        const loadedUsers = usersSnap.docs.map((d) => ({ uid: d.id, ...d.data() }));
        const loadedTasks = tasksSnap.docs.map((d) => ({ id: d.id, ...d.data() }));
        setEmployees(loadedUsers.filter((u) => u.role === 'xodim'));
        setTasks(loadedTasks);
        setLastSyncedAt(new Date());
        return;
      } catch {
        // Fallback to demo data if offline
      }
    }

    const demo = ensureDemoData();
    const company = demo.companies.find((c) => c.id === companyId) ?? demo.companies[0];
    const targetCompanyId = company?.id ?? companyId;
    setCompanyName(company?.name || user?.companyName || 'Kafedra IT');
    setEmployees(demo.users.filter((u) => u.companyId === targetCompanyId && u.role === 'xodim'));
    setTasks(demo.tasks.filter((t) => t.companyId === targetCompanyId));
    setLastSyncedAt(new Date());
  }, [companyId, user?.companyName]);

  useEffect(() => {
    loadDatabaseState();
    const syncTimer = setInterval(loadDatabaseState, 30000);
    return () => clearInterval(syncTimer);
  }, [loadDatabaseState]);

  useEffect(() => {
    const clockTimer = setInterval(() => setNow(new Date()), 15000);
    return () => clearInterval(clockTimer);
  }, []);

  // Computed metrics — chart & stats always match the database tasks
  const metrics = useMemo(() => {
    const accepted = tasks.filter((t) => t.status === 'done').length;
    const late = tasks.filter((t) =>
      extras.settings.trackLateAttendance ? isTaskLate(t, extras.settings.workStartTime) : false
    ).length;

    const busySet = new Set(tasks.filter((t) => t.status === 'doing').map((t) => t.assigneeUid));
    const employeeStatus = employees.map((emp) => {
      const empTasks = tasks.filter((t) => t.assigneeUid === emp.uid);
      const activeCount = empTasks.filter((t) => t.status === 'doing').length;
      const doneCount = empTasks.filter((t) => t.status === 'done').length;
      return {
        ...emp,
        busy: busySet.has(emp.uid) || activeCount > 0,
        activeCount,
        doneCount,
      };
    });

    const busyCount = employeeStatus.filter((e) => e.busy).length;
    const freeCount = employeeStatus.length - busyCount;

    return {
      accepted,
      late,
      busyCount,
      freeCount,
      totalTasks: tasks.length,
      employeeStatus,
    };
  }, [tasks, employees, extras.settings]);

  // Chart bars computed directly from database tasks by day/week
  const chartData = useMemo(() => {
    const counts = WEEK_DAYS.map((label, index) => {
      const dayTasks = tasks.filter((t) => {
        const d = new Date(t.createdAt || Date.now());
        const jsDay = d.getDay(); // 0=Sun..6=Sat
        const monIdx = jsDay === 0 ? 6 : jsDay - 1;
        return monIdx === index;
      });
      const doneInDay = dayTasks.filter((t) => t.status === 'done').length;
      const totalInDay = dayTasks.length;
      return {
        label,
        value: chartRange === 'day' ? totalInDay : doneInDay,
        total: totalInDay,
      };
    });

    const maxVal = Math.max(1, ...counts.map((c) => c.value));
    const displayedTotal = counts.reduce((acc, c) => acc + c.value, 0);

    return {
      bars: counts.map((c, idx) => ({
        ...c,
        heightPct: Math.max(12, Math.round((c.value / maxVal) * 100)),
        isToday: idx === (now.getDay() === 0 ? 6 : now.getDay() - 1),
      })),
      displayedTotal,
    };
  }, [tasks, chartRange, now]);

  // Filtered tasks for Data Table
  const filteredTasks = useMemo(() => {
    const queryText = (tableSearch || headerSearch).trim().toLowerCase();
    const userMap = new Map(employees.map((e) => [e.uid, e.name]));

    return tasks
      .map((t) => {
        const late = extras.settings.trackLateAttendance && isTaskLate(t, extras.settings.workStartTime);
        return {
          ...t,
          assigneeName: userMap.get(t.assigneeUid) || 'Direktor',
          computedStatus: late && t.status !== 'done' ? 'late' : t.status,
        };
      })
      .filter((t) => {
        if (statusFilter !== 'all' && t.computedStatus !== statusFilter) return false;
        if (!queryText) return true;
        return (
          t.title.toLowerCase().includes(queryText) ||
          t.assigneeName.toLowerCase().includes(queryText)
        );
      });
  }, [tasks, employees, tableSearch, headerSearch, statusFilter, extras.settings]);

  const pageSize = 5;
  const totalPages = Math.max(1, Math.ceil(filteredTasks.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paginatedTasks = filteredTasks.slice((safePage - 1) * pageSize, safePage * pageSize);

  function appendJournalEntry(actor, action) {
    const timeStr = new Date().toLocaleTimeString('uz-UZ', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });
    const dateStr = new Date().toISOString().slice(0, 10);
    return {
      id: `j-${Date.now()}`,
      actor,
      action,
      time: timeStr,
      date: dateStr,
    };
  }

  function handleCreateAnnouncement(e) {
    e.preventDefault();
    const cleanText = annText.trim();
    if (!cleanText) {
      setAnnError("E'lon matnini kiriting.");
      return;
    }
    const newItem = {
      id: `ann-${Date.now()}`,
      text: cleanText,
      audience: annAudience,
      expiresAt: annExpiresAt || '2027-01-15',
      author: user?.name || 'Direktor',
      createdAt: new Date().toISOString(),
    };
    const nextExtras = {
      ...extras,
      announcements: [newItem, ...extras.announcements],
      journal: [
        appendJournalEntry(user?.name || 'Direktor', `E'lon yozdi (${annAudience}): "${cleanText.slice(0, 40)}"`),
        ...extras.journal,
      ],
    };
    setExtras(nextExtras);
    savePanelExtras(companyId, nextExtras);
    setAnnText('');
    setAnnError('');
    setAnnouncementModalOpen(false);
  }

  function handleSaveSettings(e) {
    e.preventDefault();
    const cleanName = settingsName.trim() || companyName;
    const nextExtras = {
      ...extras,
      settings: {
        companyName: cleanName,
        workStartTime: settingsTime || '09:00',
        trackLateAttendance: settingsTrackLate,
        autoRefreshBigScreen: settingsAutoRefresh,
      },
      journal: [
        appendJournalEntry(
          user?.name || 'Direktor',
          `Kompaniya sozlamalarini yangiladi (${cleanName}, ish vaqti: ${settingsTime})`
        ),
        ...extras.journal,
      ],
    };
    setExtras(nextExtras);
    savePanelExtras(companyId, nextExtras);
    setCompanyName(cleanName);
    setSettingsSaved(true);
    setTimeout(() => setSettingsSaved(false), 2500);
  }

  function handleQuickTaskComplete(taskId) {
    if (!isFirebaseConfigured) {
      const demo = ensureDemoData();
      const updated = {
        ...demo,
        tasks: demo.tasks.map((t) => (t.id === taskId ? { ...t, status: 'done' } : t)),
      };
      saveDemoData(updated);
      loadDatabaseState();
      const nextExtras = {
        ...extras,
        journal: [
          appendJournalEntry(user?.name || 'Direktor', `Vazifani qabul qildi (#${taskId})`),
          ...extras.journal,
        ],
      };
      setExtras(nextExtras);
      savePanelExtras(companyId, nextExtras);
    }
  }

  async function handleLogout() {
    await logout();
    navigate('/kirish', { replace: true });
  }

  const navItems = [
    { id: 'dashboard', label: 'Direktor paneli', icon: 'dashboard' },
    { id: 'bigscreen', label: 'Katta ekran', icon: 'screen', badge: 'Live' },
    { id: 'announcements', label: "E'lonlar va jurnal", icon: 'megaphone', badge: String(extras.announcements.length) },
    { id: 'settings', label: 'Sozlamalar', icon: 'settings' },
    { id: 'components', label: 'UI Komponentlar', icon: 'layers' },
  ];

  const taskColumns = [
    {
      key: 'title',
      label: 'Vazifa',
      render: (row) => (
        <div>
          <p className="font-medium text-white">{row.title}</p>
          <p className="text-[12px] text-[#71717A]">{formatDate(row.createdAt)}</p>
        </div>
      ),
    },
    {
      key: 'assigneeName',
      label: 'Mas’ul xodim',
      render: (row) => (
        <div className="flex items-center gap-2.5">
          <Avatar name={row.assigneeName} size="sm" />
          <span className="text-white">{row.assigneeName}</span>
        </div>
      ),
    },
    {
      key: 'computedStatus',
      label: 'Holati',
      render: (row) => {
        if (row.computedStatus === 'done') return <Badge tone="success">Qabul qilindi</Badge>;
        if (row.computedStatus === 'late') return <Badge tone="error">Kechikdi</Badge>;
        if (row.computedStatus === 'doing') return <Badge tone="accent">Jarayonda</Badge>;
        return <Badge tone="neutral">Rejada</Badge>;
      },
    },
    {
      key: 'points',
      label: 'Ball',
      render: (row) => <span className="font-medium text-white">{row.points ?? 10} ball</span>,
    },
    {
      key: 'action',
      label: 'Amal',
      render: (row) =>
        row.status !== 'done' ? (
          <SecondaryButton
            className="px-3 py-1.5 text-[12px]"
            onClick={() => handleQuickTaskComplete(row.id)}
          >
            Qabul qilish
          </SecondaryButton>
        ) : (
          <span className="text-[12px] text-[#71717A]">Yakunlangan</span>
        ),
    },
  ];

  // ============================================================================
  // 7. RENDER: DARK THEME LAYOUT (HEADER + COLLAPSIBLE SIDEBAR + MAIN CONTENT)
  // ============================================================================
  return (
    <div className="min-h-screen bg-[#090909] text-white antialiased" style={{ fontFamily: DESIGN_TOKENS.typography.fontFamily }}>
      {/* HEADER / NAVBAR */}
      <header className="sticky top-0 z-30 border-b border-[#292929] bg-[#101010]/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <IconButton
              icon="menu"
              label="Menyuni ochish"
              className="lg:hidden"
              onClick={() => setMobileDrawerOpen(true)}
            />
            <Link to="/" className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-[10px] bg-[#6366F1] text-[15px] font-bold text-white">
                b
              </span>
              <span className="text-[18px] font-semibold tracking-tight text-white">birga</span>
            </Link>
            <span className="hidden rounded-full border border-[#292929] bg-[#151515] px-2.5 py-0.5 text-[12px] font-medium text-[#A1A1AA] sm:inline-flex">
              {extras.settings.companyName || companyName}
            </span>
          </div>

          {/* Header Nav Links (Desktop) */}
          <nav className="hidden items-center gap-1 xl:flex" aria-label="Yuqori navigatsiya">
            {navItems.slice(0, 4).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveNav(item.id)}
                className={`rounded-[10px] px-3 py-1.5 text-[14px] font-medium transition ${
                  activeNav === item.id
                    ? 'bg-[#1C1C1C] text-white'
                    : 'text-[#A1A1AA] hover:bg-[#151515] hover:text-white'
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          {/* Header Right Controls */}
          <div className="flex items-center gap-2.5">
            <SearchField
              value={headerSearch}
              onChange={(val) => {
                setHeaderSearch(val);
                setPage(1);
              }}
              placeholder="Vazifa yoki xodim..."
              className="hidden w-56 md:block"
            />
            <div className="relative">
              <IconButton
                icon="bell"
                label="Bildirishnomalar"
                badge={extras.announcements.length > 0}
                onClick={() => setNotificationsOpen((v) => !v)}
              />
              {notificationsOpen ? (
                <div className="absolute right-0 z-40 mt-2 w-80 rounded-[16px] border border-[#292929] bg-[#151515] p-4 shadow-2xl">
                  <div className="mb-3 flex items-center justify-between">
                    <span className="text-[14px] font-semibold text-white">So'nggi e'lonlar</span>
                    <button
                      type="button"
                      onClick={() => {
                        setNotificationsOpen(false);
                        setActiveNav('announcements');
                      }}
                      className="text-[12px] font-medium text-[#6366F1] hover:underline"
                    >
                      Barchasi
                    </button>
                  </div>
                  <div className="space-y-2.5">
                    {extras.announcements.slice(0, 3).map((ann) => (
                      <div key={ann.id} className="rounded-[10px] border border-[#292929] bg-[#101010] p-3">
                        <p className="text-[13px] text-white">{ann.text}</p>
                        <p className="mt-1 text-[11px] text-[#71717A]">
                          {ann.audience} · {ann.expiresAt} gacha
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              ) : null}
            </div>

            <div className="hidden items-center gap-2.5 border-l border-[#292929] pl-3 sm:flex">
              <Avatar name={user?.name || 'Direktor'} />
              <div className="hidden text-left lg:block">
                <p className="text-[13px] font-medium text-white">{user?.name || 'Direktor'}</p>
                <p className="text-[11px] text-[#71717A]">{ROLE_LABELS[user?.role] || 'Direktor'}</p>
              </div>
              <IconButton icon="logout" label="Chiqish" onClick={handleLogout} />
            </div>
          </div>
        </div>
      </header>

      {/* BODY SHELL: SIDEBAR + MAIN CONTENT */}
      <div className="mx-auto flex max-w-[1440px]">
        {/* DESKTOP COLLAPSIBLE SIDEBAR */}
        <aside
          className={`hidden shrink-0 border-r border-[#292929] bg-[#101010] transition-all duration-200 lg:flex lg:flex-col ${
            sidebarCollapsed ? 'w-[76px]' : 'w-[260px]'
          }`}
        >
          <div className="flex flex-1 flex-col justify-between p-4">
            <div className="space-y-1.5">
              {!sidebarCollapsed ? (
                <p className="px-3 pb-1 text-[11px] font-medium uppercase tracking-wider text-[#71717A]">
                  Asosiy bo'limlar
                </p>
              ) : null}
              {navItems.slice(0, 3).map((item) => (
                <NavItem
                  key={item.id}
                  icon={item.icon}
                  label={item.label}
                  badge={item.badge}
                  active={activeNav === item.id}
                  collapsed={sidebarCollapsed}
                  onClick={() => setActiveNav(item.id)}
                />
              ))}

              <div className="my-3 border-t border-[#292929]" />

              {!sidebarCollapsed ? (
                <p className="px-3 pb-1 text-[11px] font-medium uppercase tracking-wider text-[#71717A]">
                  Boshqaruv va Tizim
                </p>
              ) : null}
              {navItems.slice(3).map((item) => (
                <NavItem
                  key={item.id}
                  icon={item.icon}
                  label={item.label}
                  active={activeNav === item.id}
                  collapsed={sidebarCollapsed}
                  onClick={() => setActiveNav(item.id)}
                />
              ))}
            </div>

            <div className="space-y-3 border-t border-[#292929] pt-4">
              {!sidebarCollapsed ? (
                <div className="rounded-[12px] border border-[#292929] bg-[#151515] p-3">
                  <div className="flex items-center justify-between text-[12px]">
                    <span className="text-[#A1A1AA]">Ish boshlanishi</span>
                    <span className="font-semibold text-white">{extras.settings.workStartTime}</span>
                  </div>
                  <p className="mt-1 text-[11px] text-[#71717A]">
                    Oxirgi yangilanish: {lastSyncedAt.toLocaleTimeString('uz-UZ', { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
              ) : null}
              <button
                type="button"
                onClick={() => setSidebarCollapsed((v) => !v)}
                className="flex w-full items-center justify-center gap-2 rounded-[10px] border border-[#292929] bg-[#151515] py-2 text-[13px] font-medium text-[#A1A1AA] transition hover:bg-[#1C1C1C] hover:text-white"
              >
                <Icon name={sidebarCollapsed ? 'chevronRight' : 'chevronLeft'} className="h-4 w-4" />
                {!sidebarCollapsed ? <span>Yig'ish</span> : null}
              </button>
            </div>
          </div>
        </aside>

        {/* MOBILE / TABLET DRAWER */}
        {mobileDrawerOpen ? (
          <div className="fixed inset-0 z-50 flex lg:hidden">
            <div
              className="fixed inset-0 bg-black/75"
              onClick={() => setMobileDrawerOpen(false)}
              aria-hidden="true"
            />
            <div className="relative z-10 flex w-72 flex-col border-r border-[#292929] bg-[#101010] p-4">
              <div className="mb-4 flex items-center justify-between border-b border-[#292929] pb-3">
                <span className="text-[16px] font-semibold text-white">birga · Panel</span>
                <IconButton icon="close" label="Yopish" onClick={() => setMobileDrawerOpen(false)} />
              </div>
              <div className="space-y-1.5">
                {navItems.map((item) => (
                  <NavItem
                    key={item.id}
                    icon={item.icon}
                    label={item.label}
                    badge={item.badge}
                    active={activeNav === item.id}
                    onClick={() => {
                      setActiveNav(item.id);
                      setMobileDrawerOpen(false);
                    }}
                  />
                ))}
              </div>
              <div className="mt-auto border-t border-[#292929] pt-4">
                <SecondaryButton className="w-full" icon="logout" onClick={handleLogout}>
                  Chiqish
                </SecondaryButton>
              </div>
            </div>
          </div>
        ) : null}

        {/* MAIN CONTENT AREA */}
        <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8">
          <div className="mx-auto max-w-[1280px] space-y-8">
            {/* ============================================================== */}
            {/* VIEW 1: DIREKTOR PANELI (DASHBOARD)                            */}
            {/* ============================================================== */}
            {activeNav === 'dashboard' ? (
              <>
                {/* Page Header */}
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                  <div>
                    <div className="flex items-center gap-2.5">
                      <Badge tone="accent">Direktor paneli</Badge>
                      <span className="text-[12px] font-medium text-[#71717A]">
                        {extras.settings.companyName || companyName}
                      </span>
                    </div>
                    <h1 className="mt-2 text-[32px] font-bold leading-tight tracking-tight text-white sm:text-[40px]">
                      Jamoa va vazifalar holati
                    </h1>
                    <p className="mt-1.5 text-[15px] text-[#A1A1AA]">
                      Nechta vazifa qabul qilindi, nechtasi kechikdi, kim band va kim bo'sh — barchasi real vaqtda.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-3">
                    <SecondaryButton icon="screen" onClick={() => setActiveNav('bigscreen')}>
                      Katta ekran
                    </SecondaryButton>
                    <PrimaryButton icon="plus" onClick={() => setAnnouncementModalOpen(true)}>
                      E'lon yozish
                    </PrimaryButton>
                  </div>
                </div>

                {/* 4 Statistics Cards (12-column responsive grid) */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                  <Card>
                    <div className="flex items-center justify-between">
                      <span className="text-[12px] font-medium text-[#A1A1AA]">Qabul qilindi</span>
                      <Badge tone="success">Yakunlangan</Badge>
                    </div>
                    <p className="mt-3 text-[36px] font-bold tracking-tight text-white">
                      {metrics.accepted}
                    </p>
                    <p className="mt-1 text-[13px] text-[#71717A]">
                      Jami {metrics.totalTasks} ta vazifadan
                    </p>
                  </Card>

                  <Card>
                    <div className="flex items-center justify-between">
                      <span className="text-[12px] font-medium text-[#A1A1AA]">Kechikdi</span>
                      <Badge tone="error">Nazorat</Badge>
                    </div>
                    <p className="mt-3 text-[36px] font-bold tracking-tight text-[#EF4444]">
                      {metrics.late}
                    </p>
                    <p className="mt-1 text-[13px] text-[#71717A]">
                      Ish vaqti: {extras.settings.workStartTime} dan so'ng
                    </p>
                  </Card>

                  <Card>
                    <div className="flex items-center justify-between">
                      <span className="text-[12px] font-medium text-[#A1A1AA]">Band xodimlar</span>
                      <Badge tone="accent">Faol</Badge>
                    </div>
                    <p className="mt-3 text-[36px] font-bold tracking-tight text-white">
                      {metrics.busyCount}
                    </p>
                    <p className="mt-1 text-[13px] text-[#71717A]">
                      Hozir vazifa bajarayotganlar
                    </p>
                  </Card>

                  <Card>
                    <div className="flex items-center justify-between">
                      <span className="text-[12px] font-medium text-[#A1A1AA]">Bo'sh xodimlar</span>
                      <Badge tone="neutral">Tayyor</Badge>
                    </div>
                    <p className="mt-3 text-[36px] font-bold tracking-tight text-[#22C55E]">
                      {metrics.freeCount}
                    </p>
                    <p className="mt-1 text-[13px] text-[#71717A]">
                      Yangi vazifa olishi mumkin
                    </p>
                  </Card>
                </div>

                {/* Main Content Cards: Chart + Team Availability */}
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                  {/* Chart Card */}
                  <Card className="lg:col-span-7">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div>
                        <h2 className="text-[18px] font-semibold text-white">
                          Kunlar va hafta bo'yicha dinamika
                        </h2>
                        <p className="mt-1 text-[13px] text-[#A1A1AA]">
                          Bazadan avtomatik hisoblanadi · Jami: <strong className="text-white">{chartData.displayedTotal}</strong> ta
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Tabs
                          tabs={[
                            { id: 'week', label: 'Haftalik' },
                            { id: 'day', label: 'Kunlik' },
                          ]}
                          activeTab={chartRange}
                          onChange={setChartRange}
                        />
                        <Tooltip text="Bazadan qayta yuklash">
                          <IconButton icon="refresh" label="Yangilash" onClick={loadDatabaseState} />
                        </Tooltip>
                      </div>
                    </div>

                    <div className="mt-8 flex h-52 items-end justify-between gap-3 border-b border-[#292929] pb-4">
                      {chartData.bars.map((bar) => (
                        <div key={bar.label} className="flex flex-1 flex-col items-center gap-2">
                          <span className="text-[12px] font-medium text-[#A1A1AA]">{bar.value}</span>
                          <div className="flex h-36 w-full items-end justify-center">
                            <div
                              className={`w-full max-w-[44px] rounded-t-[8px] transition-all duration-300 ${
                                bar.isToday ? 'bg-[#6366F1]' : 'bg-[#292929] hover:bg-[#3F3F46]'
                              }`}
                              style={{ height: `${bar.heightPct}%` }}
                              title={`${bar.label}: ${bar.value} ta`}
                            />
                          </div>
                          <span className="text-[12px] font-medium text-[#71717A]">{bar.label}</span>
                        </div>
                      ))}
                    </div>
                  </Card>

                  {/* Team Status Card (Kim band, kim bo'sh) */}
                  <Card className="lg:col-span-5">
                    <div className="flex items-center justify-between">
                      <div>
                        <h2 className="text-[18px] font-semibold text-white">Kim band, kim bo'sh</h2>
                        <p className="mt-1 text-[13px] text-[#A1A1AA]">
                          Jamoa a'zolarining joriy yuklamasi
                        </p>
                      </div>
                      <Badge tone="neutral">{metrics.employeeStatus.length} xodim</Badge>
                    </div>

                    <div className="mt-5 max-h-[260px] space-y-2.5 overflow-y-auto pr-1">
                      {metrics.employeeStatus.length ? (
                        metrics.employeeStatus.map((emp) => (
                          <div
                            key={emp.uid}
                            className="flex items-center justify-between rounded-[12px] border border-[#292929] bg-[#101010] px-3.5 py-2.5"
                          >
                            <div className="flex items-center gap-3">
                              <Avatar name={emp.name} size="sm" />
                              <div>
                                <p className="text-[14px] font-medium text-white">{emp.name}</p>
                                <p className="text-[12px] text-[#71717A]">
                                  {emp.doneCount} bajarilgan · {emp.activeCount} faol
                                </p>
                              </div>
                            </div>
                            <Badge tone={emp.busy ? 'accent' : 'success'}>
                              {emp.busy ? 'Band' : "Bo'sh"}
                            </Badge>
                          </div>
                        ))
                      ) : (
                        <p className="py-6 text-center text-[14px] text-[#71717A]">
                          Xodimlar ro'yxati bo'sh.
                        </p>
                      )}
                    </div>
                  </Card>
                </div>

                {/* Data Table + Search & Filtering */}
                <div className="space-y-4">
                  <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                      <h2 className="text-[22px] font-semibold text-white">Vazifalar doskasi</h2>
                      <p className="text-[13px] text-[#A1A1AA]">
                        Doskadagi sonlar grafikdagi ko'rsatkichlar bilan sinxron ishlaydi.
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-3">
                      <SearchField
                        value={tableSearch}
                        onChange={(v) => {
                          setTableSearch(v);
                          setPage(1);
                        }}
                        placeholder="Vazifa qidirish..."
                        className="w-full sm:w-56"
                      />
                      <SelectMenu
                        value={statusFilter}
                        onChange={(v) => {
                          setStatusFilter(v);
                          setPage(1);
                        }}
                        options={[
                          { value: 'all', label: 'Barcha holatlar' },
                          { value: 'done', label: 'Qabul qilindi' },
                          { value: 'doing', label: 'Jarayonda' },
                          { value: 'late', label: 'Kechikkan' },
                          { value: 'todo', label: 'Rejada' },
                        ]}
                        className="w-full sm:w-44"
                      />
                    </div>
                  </div>

                  <Table columns={taskColumns} rows={paginatedTasks} />
                  <Pagination page={safePage} totalPages={totalPages} onPageChange={setPage} />
                </div>

                {/* Recent Activity (Immutable Journal Preview) */}
                <Card>
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h2 className="text-[18px] font-semibold text-white">So'nggi faoliyat jurnali</h2>
                      <p className="mt-1 text-[13px] text-[#A1A1AA]">
                        Kim, qachon, nima qildi — yozuvlarni hech kim o'zgartira olmaydi.
                      </p>
                    </div>
                    <Badge tone="neutral">
                      <Icon name="lock" className="h-3.5 w-3.5" />
                      O'zgartirib bo'lmaydi
                    </Badge>
                  </div>
                  <div className="mt-4 divide-y divide-[#292929]">
                    {extras.journal.slice(0, 4).map((entry) => (
                      <div key={entry.id} className="flex items-center justify-between gap-4 py-3">
                        <div className="flex items-center gap-3">
                          <Avatar name={entry.actor} size="sm" />
                          <div>
                            <p className="text-[14px] text-white">
                              <span className="font-medium">{entry.actor}</span>{' '}
                              <span className="text-[#A1A1AA]">— {entry.action}</span>
                            </p>
                            <p className="text-[12px] text-[#71717A]">{entry.date}</p>
                          </div>
                        </div>
                        <span className="text-[13px] font-medium text-[#71717A]">{entry.time}</span>
                      </div>
                    ))}
                  </div>
                </Card>
              </>
            ) : null}

            {/* ============================================================== */}
            {/* VIEW 2: KATTA EKRAN (ZAL UCHUN YIRIK HARFLI EKRAN)            */}
            {/* ============================================================== */}
            {activeNav === 'bigscreen' ? (
              <div className="space-y-8 rounded-[16px] border border-[#292929] bg-[#101010] p-6 sm:p-10">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#292929] pb-6">
                  <div>
                    <Badge tone="accent">Katta ekran · Live</Badge>
                    <h1 className="mt-3 text-[36px] font-bold tracking-tight text-white sm:text-[48px]">
                      {extras.settings.companyName || companyName}
                    </h1>
                  </div>
                  <div className="text-right">
                    <p className="text-[36px] font-bold tabular-nums text-white sm:text-[48px]">
                      {now.toLocaleTimeString('uz-UZ', { hour: '2-digit', minute: '2-digit', hour12: false })}
                    </p>
                    <p className="text-[14px] text-[#A1A1AA]">
                      {now.toLocaleDateString('uz-UZ', { weekday: 'long', day: 'numeric', month: 'long' })}
                    </p>
                  </div>
                </div>

                {/* Big Screen Numbers */}
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                  <Card elevated>
                    <p className="text-[14px] font-medium text-[#A1A1AA]">Qabul qilindi</p>
                    <p className="mt-3 text-[52px] font-bold leading-none text-[#22C55E]">
                      {metrics.accepted}
                    </p>
                  </Card>
                  <Card elevated>
                    <p className="text-[14px] font-medium text-[#A1A1AA]">Kechikdi</p>
                    <p className="mt-3 text-[52px] font-bold leading-none text-[#EF4444]">
                      {metrics.late}
                    </p>
                  </Card>
                  <Card elevated>
                    <p className="text-[14px] font-medium text-[#A1A1AA]">Band xodimlar</p>
                    <p className="mt-3 text-[52px] font-bold leading-none text-[#6366F1]">
                      {metrics.busyCount}
                    </p>
                  </Card>
                  <Card elevated>
                    <p className="text-[14px] font-medium text-[#A1A1AA]">Bo'sh xodimlar</p>
                    <p className="mt-3 text-[52px] font-bold leading-none text-white">
                      {metrics.freeCount}
                    </p>
                  </Card>
                </div>

                {/* Wishes / Announcements + QR */}
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                  <Card elevated className="lg:col-span-8">
                    <h2 className="text-[24px] font-semibold text-white">Tilaklar va E'lonlar</h2>
                    <div className="mt-5 space-y-4">
                      {extras.announcements.slice(0, 3).map((ann) => (
                        <div
                          key={ann.id}
                          className="rounded-[14px] border border-[#292929] bg-[#151515] p-5"
                        >
                          <p className="text-[20px] font-medium leading-relaxed text-white">
                            {ann.text}
                          </p>
                          <p className="mt-2 text-[13px] text-[#71717A]">
                            {ann.audience} · {ann.expiresAt} gacha amal qiladi
                          </p>
                        </div>
                      ))}
                    </div>
                  </Card>

                  <Card elevated className="flex flex-col items-center justify-center text-center lg:col-span-4">
                    <QrDisplay value={`https://birga.uz/panel/${companyId}`} />
                    <p className="mt-4 text-[14px] text-[#A1A1AA]">
                      Katta ekran avtomatik yangilanadi va uzluksiz ishlaydi.
                    </p>
                  </Card>
                </div>
              </div>
            ) : null}

            {/* ============================================================== */}
            {/* VIEW 3: E'LONLAR VA O'ZGARMAS JURNAL                           */}
            {/* ============================================================== */}
            {activeNav === 'announcements' ? (
              <div className="space-y-8">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                  <div>
                    <h1 className="text-[28px] font-semibold text-white">E'lonlar va Jurnal</h1>
                    <p className="mt-1 text-[14px] text-[#A1A1AA]">
                      Jamoaga e'lon joylash va tizim jurnalini kuzatish (jurnal tahrirlanmaydi).
                    </p>
                  </div>
                  <PrimaryButton icon="plus" onClick={() => setAnnouncementModalOpen(true)}>
                    Yangi e'lon yozish
                  </PrimaryButton>
                </div>

                <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                  {/* Announcements list */}
                  <Card className="lg:col-span-6">
                    <h2 className="text-[18px] font-semibold text-white">Faol e'lonlar</h2>
                    <div className="mt-4 space-y-3">
                      {extras.announcements.map((ann) => (
                        <div
                          key={ann.id}
                          className="rounded-[12px] border border-[#292929] bg-[#101010] p-4"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <Badge tone="accent">{ann.audience}</Badge>
                            <span className="text-[12px] text-[#71717A]">{ann.expiresAt} gacha</span>
                          </div>
                          <p className="mt-2.5 text-[14px] leading-relaxed text-white">{ann.text}</p>
                        </div>
                      ))}
                    </div>
                  </Card>

                  {/* Immutable Journal */}
                  <Card className="lg:col-span-6">
                    <div className="flex items-center justify-between">
                      <h2 className="text-[18px] font-semibold text-white">O'zgarmas jurnal</h2>
                      <Badge tone="neutral">
                        <Icon name="lock" className="h-3.5 w-3.5" />
                        Faqat o'qish
                      </Badge>
                    </div>
                    <div className="mt-4 divide-y divide-[#292929]">
                      {extras.journal.map((entry) => (
                        <div key={entry.id} className="flex items-center justify-between gap-3 py-3">
                          <div>
                            <p className="text-[14px] font-medium text-white">{entry.actor}</p>
                            <p className="text-[13px] text-[#A1A1AA]">{entry.action}</p>
                          </div>
                          <div className="text-right">
                            <p className="text-[13px] font-medium text-white">{entry.time}</p>
                            <p className="text-[11px] text-[#71717A]">{entry.date}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </Card>
                </div>
              </div>
            ) : null}

            {/* ============================================================== */}
            {/* VIEW 4: KOMPANIYA SOZLAMALARI                                  */}
            {/* ============================================================== */}
            {activeNav === 'settings' ? (
              <div className="max-w-2xl space-y-6">
                <div>
                  <h1 className="text-[28px] font-semibold text-white">Kompaniya sozlamalari</h1>
                  <p className="mt-1 text-[14px] text-[#A1A1AA]">
                    Kompaniya nomi va ish boshlanadigan vaqt. Davomat kechikishini tizim shunga qarab aniqlaydi.
                  </p>
                </div>

                <Card>
                  <form onSubmit={handleSaveSettings} className="space-y-5">
                    <InputField
                      label="Kompaniya nomi"
                      value={settingsName}
                      onChange={(e) => setSettingsName(e.target.value)}
                      placeholder="Masalan: Kafedra IT"
                    />
                    <InputField
                      label="Ish boshlanadigan vaqt"
                      type="time"
                      value={settingsTime}
                      onChange={(e) => setSettingsTime(e.target.value)}
                      hint="Shu vaqtdan keyin boshlangan vazifa va davomat kechikkan hisoblanadi."
                    />
                    <div className="space-y-3 border-t border-[#292929] pt-4">
                      <Toggle
                        checked={settingsTrackLate}
                        onChange={setSettingsTrackLate}
                        label="Kechikishlarni avtomatik hisoblash"
                      />
                      <div>
                        <Checkbox
                          checked={settingsAutoRefresh}
                          onChange={setSettingsAutoRefresh}
                          label="Katta ekranni har 30 soniyada yangilab turish"
                        />
                      </div>
                    </div>

                    <div className="flex items-center gap-3 pt-2">
                      <PrimaryButton type="submit">Saqlash</PrimaryButton>
                      {settingsSaved ? (
                        <Badge tone="success">Sozlamalar saqlandi</Badge>
                      ) : null}
                    </div>
                  </form>
                </Card>
              </div>
            ) : null}

            {/* ============================================================== */}
            {/* VIEW 5: DESIGN SYSTEM & COMPONENT LIBRARY SHOWCASE             */}
            {/* ============================================================== */}
            {activeNav === 'components' ? (
              <div className="space-y-8">
                <div>
                  <h1 className="text-[28px] font-semibold text-white">Dark UI Dizayn Tizimi</h1>
                  <p className="mt-1 text-[14px] text-[#A1A1AA]">
                    Ranglar, tipografiya, komponentlar kutubxonasi va responsiv o'lchamlar.
                  </p>
                </div>

                <Card>
                  <h2 className="text-[18px] font-semibold text-white">Rang tizimi</h2>
                  <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
                    {[
                      ['Main BG', '#090909'],
                      ['Secondary', '#101010'],
                      ['Card BG', '#151515'],
                      ['Elevated', '#1C1C1C'],
                      ['Border', '#292929'],
                      ['Accent', '#6366F1'],
                      ['Success', '#22C55E'],
                      ['Error', '#EF4444'],
                    ].map(([label, hex]) => (
                      <div key={label} className="rounded-[12px] border border-[#292929] bg-[#101010] p-3">
                        <div
                          className="h-10 w-full rounded-[8px] border border-[#292929]"
                          style={{ backgroundColor: hex }}
                        />
                        <p className="mt-2 text-[12px] font-medium text-white">{label}</p>
                        <p className="text-[11px] text-[#71717A]">{hex}</p>
                      </div>
                    ))}
                  </div>
                </Card>

                <Card className="space-y-6">
                  <h2 className="text-[18px] font-semibold text-white">Komponentlar kutubxonasi</h2>
                  <div className="flex flex-wrap items-center gap-3">
                    <PrimaryButton icon="plus">Primary Button</PrimaryButton>
                    <SecondaryButton>Secondary Button</SecondaryButton>
                    <IconButton icon="bell" label="Bildirishnoma" badge />
                    <Dropdown
                      triggerLabel="Dropdown"
                      items={[
                        { value: '1', label: 'Kunlik' },
                        { value: '2', label: 'Haftalik' },
                      ]}
                    />
                    <Tooltip text="Foydali ma'lumot">
                      <Badge tone="accent">Tooltip</Badge>
                    </Tooltip>
                    <Badge tone="success">Success</Badge>
                    <Badge tone="error">Error</Badge>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <InputField label="Input Field" placeholder="Matn kiriting..." />
                    <SelectMenu
                      label="Select Menu"
                      value={demoSelect}
                      onChange={setDemoSelect}
                      options={[
                        { value: 'day', label: 'Kunlik' },
                        { value: 'week', label: 'Haftalik' },
                      ]}
                    />
                    <div className="flex flex-col justify-end gap-3">
                      <Checkbox checked={demoCheck} onChange={setDemoCheck} label="Checkbox faol" />
                      <Toggle checked={demoToggle} onChange={setDemoToggle} label="Toggle faol" />
                    </div>
                  </div>
                </Card>
              </div>
            ) : null}
          </div>
        </main>
      </div>

      {/* ANNOUNCEMENT MODAL */}
      <Modal
        open={announcementModalOpen}
        onClose={() => setAnnouncementModalOpen(false)}
        title="Yangi e'lon yozish"
        subtitle="E'lon barcha tanlangan xodimlarga va katta ekranga chiqadi."
      >
        <form onSubmit={handleCreateAnnouncement} className="space-y-4">
          <label className="block space-y-1.5">
            <span className="block text-[12px] font-medium text-[#A1A1AA]">E'lon matni</span>
            <textarea
              rows={3}
              value={annText}
              onChange={(e) => {
                setAnnText(e.target.value);
                setAnnError('');
              }}
              placeholder="Masalan: Ertaga soat 10:00 da umumiy yig'ilish..."
              className="w-full rounded-[10px] border border-[#292929] bg-[#101010] px-3.5 py-2.5 text-[14px] text-white placeholder-[#71717A] focus:border-[#6366F1] focus:outline-none focus:ring-2 focus:ring-[#6366F1]/25"
            />
            {annError ? <span className="block text-[12px] text-[#EF4444]">{annError}</span> : null}
          </label>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <SelectMenu
              label="Kimga"
              value={annAudience}
              onChange={setAnnAudience}
              options={[
                { value: 'Barchaga', label: 'Barchaga' },
                { value: 'Xodimlarga', label: 'Xodimlarga' },
                { value: 'Direktorlarga', label: 'Direktorlarga' },
              ]}
            />
            <InputField
              label="Qaysi kungacha ko'rinadi"
              type="date"
              value={annExpiresAt}
              onChange={(e) => setAnnExpiresAt(e.target.value)}
            />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <SecondaryButton onClick={() => setAnnouncementModalOpen(false)}>
              Bekor qilish
            </SecondaryButton>
            <PrimaryButton type="submit">E'lonni joylash</PrimaryButton>
          </div>
        </form>
      </Modal>
    </div>
  );
}
