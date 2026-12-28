import { useState } from 'react';
import { Link } from 'react-router-dom';
import AuthShell from '../../components/AuthShell.jsx';
import { Button, Field } from '../../components/ui.jsx';
import { useAuth } from '../../lib/auth.jsx';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function ForgotPassword() {
  const { resetPassword, firebaseReady } = useAuth();
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    if (!EMAIL_RE.test(email.trim())) {
      setError("Email noto'g'ri yozilgan.");
      return;
    }
    setBusy(true);
    try {
      await resetPassword(email.trim());
      setSent(true);
    } catch (err) {
      setError(err?.message ?? "Havolani yuborib bo'lmadi.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthShell
      title="Parolni tiklash"
      subtitle="Emailingizni kiriting. Parolni yangilash havolasini yuboramiz."
      footer={
        <>
          Parolni esladingizmi?{' '}
          <Link to="/kirish" className="font-semibold text-[var(--text)] underline underline-offset-4">
            Kirish
          </Link>
        </>
      }
    >
      {sent ? (
        <div className="flex flex-col gap-4">
          <p role="status" className="rounded-2xl bg-[var(--panel-soft)] p-4 text-sm leading-relaxed">
            Agar <span className="font-semibold">{email.trim()}</span> ro'yxatda bo'lsa, parolni tiklash
            havolasi emailga yuborildi. Pochta qutisini tekshiring.
          </p>
          {!firebaseReady ? (
            <p className="text-xs leading-relaxed text-[var(--muted)]">
              Demo rejimda email yuborilmaydi. Firebase sozlangach havola haqiqatan boradi.
            </p>
          ) : null}
          <Link to="/kirish" className="text-sm font-semibold text-[var(--text)] underline underline-offset-4">
            Kirish sahifasiga qaytish
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
          <Field
            id="reset-email"
            label="Email"
            type="email"
            autoComplete="email"
            placeholder="siz@kompaniya.uz"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            error={error}
          />
          <Button type="submit" disabled={busy}>
            {busy ? 'Yuborilmoqda...' : 'Havolani yuborish'}
          </Button>
        </form>
      )}
    </AuthShell>
  );
}
