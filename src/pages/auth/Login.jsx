import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import AuthShell from '../../components/AuthShell.jsx';
import { Button, Field, buttonClass } from '../../components/ui.jsx';
import { homeForRole, useAuth } from '../../lib/auth.jsx';
import { DEMO_ACCOUNTS } from '../../lib/demo.js';

export default function Login() {
  const { user, login, firebaseReady } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (user) {
    return <Navigate to={location.state?.from ?? homeForRole(user.role)} replace />;
  }

  function update(field) {
    return (event) => setForm((prev) => ({ ...prev, [field]: event.target.value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    if (!form.email.trim() || !form.password) {
      setError('Email va parolni kiriting.');
      return;
    }
    setBusy(true);
    try {
      const profile = await login(form.email, form.password);
      if (!profile) throw new Error('Profil topilmadi. Administratorga murojaat qiling.');
      navigate(homeForRole(profile.role), { replace: true });
    } catch (err) {
      setError(err?.message ?? 'Kirish amalga oshmadi.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthShell
      title="Kirish"
      subtitle="Kompaniya hisobingizga kiring."
      footer={
        <>
          Akkauntingiz yo'qmi?{' '}
          <Link to="/kompaniya-ochish" className="font-semibold text-[var(--text)] underline underline-offset-4">
            Kompaniya ochish
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
        <Field
          id="login-email"
          label="Email"
          type="email"
          autoComplete="email"
          placeholder="siz@kompaniya.uz"
          value={form.email}
          onChange={update('email')}
        />
        <Field
          id="login-password"
          label="Parol"
          type="password"
          autoComplete="current-password"
          placeholder="Kamida 6 belgi"
          value={form.password}
          onChange={update('password')}
        />

        {error ? (
          <p role="alert" className="rounded-xl bg-[var(--danger-soft)] px-3 py-2 text-sm text-[var(--danger)]">
            {error}
          </p>
        ) : null}

        <div className="flex items-center gap-3">
          <Button type="submit" disabled={busy} className="flex-1">
            {busy ? 'Kirilmoqda...' : 'Kirish'}
          </Button>
          <Link to="/kirish/qr" className={buttonClass('outline')}>
            QR bilan
          </Link>
        </div>

        <div className="flex items-center justify-between gap-3 text-sm">
          <Link to="/parolni-tiklash" className="text-[var(--muted)] transition hover:text-[var(--text)]">
            Parolni tiklash
          </Link>
          <Link to="/kompaniya-ochish" className="font-semibold text-[var(--text)] underline underline-offset-4">
            Kompaniya ochish
          </Link>
        </div>
      </form>

      {!firebaseReady ? (
        <div className="mt-6 rounded-2xl bg-[var(--panel-soft)] p-4 text-xs leading-relaxed text-[var(--muted)]">
          <p className="font-semibold text-[var(--text)]">Demo hisoblar (Firebase hali sozlanmagan)</p>
          <ul className="mt-1.5 flex flex-col gap-1">
            {DEMO_ACCOUNTS.map((account) => (
              <li key={account.email}>
                {account.role}: <code>{account.email}</code> / <code>{account.password}</code>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </AuthShell>
  );
}
