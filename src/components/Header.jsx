import { NavLink } from 'react-router-dom';
import { LANGUAGES, useI18n } from '../i18n/index.jsx';

export default function Header({ dark, onToggleTheme }) {
  const { t, lang, setLang } = useI18n();

  const navItems = [
    { to: '/', label: t('nav.home'), end: true },
    { to: '/tariflar', label: t('nav.tariffs') },
    { to: '/jamoa', label: t('nav.team') },
  ];

  return (
    <header className="header flex-wrap">
      <div className="brand">
        <span className="brand-mark">W</span>
        <div>
          <h1>Wordkontrol</h1>
          <p className="brand-sub">{t('brand.sub')}</p>
        </div>
      </div>
      <nav className="flex flex-wrap items-center gap-1" aria-label="Asosiy menyu">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) =>
              `rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                isActive
                  ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                  : 'text-[var(--muted)] hover:bg-[var(--panel-soft)] hover:text-[var(--text)]'
              }`
            }
          >
            {item.label}
          </NavLink>
        ))}
      </nav>
      <div className="flex items-center gap-2">
        <select
          value={lang}
          onChange={(event) => setLang(event.target.value)}
          aria-label={t('lang.label')}
          className="rounded-lg border border-[var(--border)] bg-transparent px-2 py-1.5 text-sm text-[var(--text)]"
        >
          {LANGUAGES.map((item) => (
            <option key={item.code} value={item.code} className="bg-[var(--panel)] text-[var(--text)]">
              {item.label}
            </option>
          ))}
        </select>
        <button type="button" className="ghost-button" onClick={onToggleTheme}>
          {dark ? t('theme.toLight') : t('theme.toDark')}
        </button>
      </div>
    </header>
  );
}
