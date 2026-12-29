import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import AuthShell from '../../components/AuthShell.jsx';
import { Button, Checkbox, Field, buttonClass } from '../../components/ui.jsx';
import { ROLE_LABELS, homeForRole, useAuth } from '../../lib/auth.jsx';
import { demoAccounts } from '../../lib/demo.js';

export default function Login() {
  const { user, login, firebaseReady } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [visible, setVisible] = useState(false);

  if (user) {
    return <Navigate to={location.state?.from ?? homeForRole(user.role)} replace />;
  }

  function update(field) {
    return (event) => setForm((prev) => ({ ...prev, [field]: event.target.value }));
  }

  function handleSubmit(event) {
    event.preventDefault();
    // Brauzer o'zi to'ldirgan qiymat holatga tushmay qolishi mumkin, shuning uchun maydonning o'zidan olinadi.
    const fields = event.currentTarget.elements;
    enter(fields['login-email'].value, fields['login-password'].value);
  }

  async function enter(email, password) {
    setError('');
    if (!email.trim() || !password) {
      setError('Email va parolni kiriting.');
      return;
    }
    setBusy(true);
    try {
      const profile = await login(email, password);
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
          type="text"
          inputMode="email"
          autoCapitalize="none"
          spellCheck={false}
          autoComplete="email"
          placeholder="siz@kompaniya.uz"
          value={form.email}
          onChange={update('email')}
        />
        <Field
          id="login-password"
          label="Parol"
          type={visible ? 'text' : 'password'}
          autoComplete="current-password"
          placeholder="Kamida 6 belgi"
          value={form.password}
          onChange={update('password')}
        />

        <Checkbox label="Parolni ko'rsatish" checked={visible} onChange={(event) => setVisible(event.target.checked)} />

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
          <p className="font-semibold text-[var(--text)]">Demo hisoblar: bosing va kiring</p>
          <ul className="mt-3 flex flex-col gap-2">
            {demoAccounts().map((account) => (
              <li key={account.email}>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => enter(account.email, account.password)}
                  className="flex w-full items-center justify-between gap-3 rounded-[10px] border border-[var(--border)] bg-[var(--panel)] px-3 py-2.5 text-left transition hover:border-[var(--accent)]"
                >
                  <span className="text-sm font-semibold text-[var(--text)]">{ROLE_LABELS[account.role]}<span className="block text-xs font-normal text-[var(--muted)]">{account.name}</span></span>
                  <span className="min-w-0 break-all text-right">
                    {account.email}
                    <br />
                    {account.password}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </AuthShell>
  );
}
