import { Link, useNavigate } from 'react-router-dom';
import { Brand, PageStub, buttonClass } from '../components/ui.jsx';
import { ROLE_LABELS, useAuth } from '../lib/auth.jsx';

// Hali tayyor bo'lmagan rol sahifalari uchun o'rin egallovchi sahifa.
export default function StubPage({
  title,
  owner,
  home = '/',
  homeLabel = 'Bosh sahifa',
  withSession = false,
}) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    navigate('/kirish', { replace: true });
  }

  return (
    <div className="min-h-screen bg-[var(--bg)] px-5 py-10">
      <div className="mx-auto w-full max-w-2xl">
        {withSession && user ? (
          <div className="mb-8 flex items-center justify-between gap-3">
            <Link to="/" aria-label="birga bosh sahifa">
              <Brand />
            </Link>
            <div className="flex items-center gap-3">
              <span className="hidden text-sm text-[var(--muted)] sm:inline">
                {user.name} · {ROLE_LABELS[user.role]}
              </span>
              <button
                type="button"
                onClick={handleLogout}
                className={buttonClass('outline', 'px-3 py-1.5 text-sm')}
              >
                Chiqish
              </button>
            </div>
          </div>
        ) : null}

        <PageStub title={title} owner={owner} />

        <div className="mt-6 flex flex-wrap items-center justify-center gap-4">
          {withSession ? (
            <Link to="/vazifalar" className={buttonClass('primary', 'px-5 py-2 text-sm')}>
              Vazifalar doskasi →
            </Link>
          ) : null}
          <Link to={home} className="text-sm font-semibold text-[var(--accent)]">
            {homeLabel}
          </Link>
        </div>
      </div>
    </div>
  );
}
