// Ibrohim: QR orqali parolsiz kirish. Havola: /kirish/qr?code=KOD
import { useState } from 'react';
import { Link, Navigate, useSearchParams } from 'react-router-dom';
import AuthShell from '../components/AuthShell.jsx';
import { Button, Field } from '../components/ui.jsx';
import { homeForRole, useAuth } from '../lib/auth.jsx';

export default function QrJoin() {
  const [params] = useSearchParams();
  const { user, joinByCode } = useAuth();
  const [code, setCode] = useState((params.get('code') ?? '').toUpperCase());
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  // Kirgan odamga ikkinchi hisob ochilmaydi, yangi kirgan odam ham shu yerdan o'z sahifasiga o'tadi.
  if (user) return <Navigate to={homeForRole(user.role)} replace />;

  async function submit(event) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError('');
    try {
      await joinByCode(code, name);
    } catch (reason) {
      setError(reason?.message || "Kirib bo'lmadi. Qayta urinib ko'ring.");
      setBusy(false);
    }
  }

  return (
    <AuthShell
      title="QR bilan kirish"
      subtitle="Direktor bergan QR kodni telefon kamerasi bilan skanerlang yoki kodni yozing. Parol kerak emas."
      footer={
        <>
          Parolingiz bormi?{' '}
          <Link to="/kirish" className="font-semibold text-[var(--text)] underline underline-offset-4">
            Parol bilan kirish
          </Link>
        </>
      }
    >
      <form onSubmit={submit} className="flex flex-col gap-4" noValidate>
        <Field id="qr-code" label="Taklif kodi" placeholder="8 ta belgi" maxLength={20} autoComplete="off" value={code} onChange={(event) => setCode(event.target.value.toUpperCase())} />
        <Field
          id="qr-name"
          label="Ismingiz"
          placeholder="Aziza Karimova"
          maxLength={100}
          autoComplete="name"
          hint="Hisobdan chiqsangiz, qaytib kirish uchun kod yana kerak bo'ladi va yangi hisob ochiladi."
          value={name}
          onChange={(event) => setName(event.target.value)}
        />
        {error ? (
          <p role="alert" className="rounded-xl bg-[var(--danger-soft)] px-3 py-2 text-sm text-[var(--danger)]">
            {error}
          </p>
        ) : null}
        <Button type="submit" disabled={busy}>
          {busy ? 'Kirilmoqda…' : 'Kirish'}
        </Button>
      </form>
    </AuthShell>
  );
}
