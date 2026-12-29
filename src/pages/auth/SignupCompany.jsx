import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AuthShell from '../../components/AuthShell.jsx';
import { Button, Field, SelectField } from '../../components/ui.jsx';
import { homeForRole, useAuth } from '../../lib/auth.jsx';

const INDUSTRIES = [
  'Kafe va restoran',
  "Ta'lim",
  'IT',
  'Savdo',
  'Ishlab chiqarish',
  'Xizmatlar',
  'Turizm',
  'Logistika',
  'Dizayn',
  'Media',
  'Boshqa',
];

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function SignupCompany() {
  const { user, signupCompany } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    companyName: '',
    industry: INDUSTRIES[0],
    directorName: '',
    email: '',
    password: '',
  });
  const [errors, setErrors] = useState({});
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  function update(field) {
    return (event) => setForm((prev) => ({ ...prev, [field]: event.target.value }));
  }

  function validate(form) {
    const next = {};
    if (form.companyName.trim().length < 2) next.companyName = 'Kompaniya nomini kiriting.';
    if (form.directorName.trim().length < 2) next.directorName = 'Direktor ismini kiriting.';
    if (!EMAIL_RE.test(form.email.trim())) next.email = "Email noto'g'ri yozilgan.";
    if (form.password.length < 6) next.password = "Parol kamida 6 belgidan iborat bo'lsin.";
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    // Brauzer o'zi to'ldirgan qiymat holatga tushmay qolishi mumkin, shuning uchun maydonning o'zidan olinadi.
    const fields = event.currentTarget.elements;
    const form = {
      companyName: fields['company-name'].value,
      industry: fields['company-industry'].value,
      directorName: fields['director-name'].value,
      email: fields['signup-email'].value,
      password: fields['signup-password'].value,
    };
    setForm(form);
    if (!validate(form)) return;
    setBusy(true);
    try {
      const profile = await signupCompany({
        companyName: form.companyName.trim(),
        industry: form.industry,
        directorName: form.directorName.trim(),
        email: form.email.trim(),
        password: form.password,
      });
      navigate(homeForRole(profile.role), { replace: true });
    } catch (err) {
      setError(err?.message ?? "Kompaniyani ochib bo'lmadi.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthShell
      title="Kompaniya ochish"
      subtitle="Jamoangiz uchun ish maydoni oching. 5 kishigacha bepul."
      footer={
        <>
          Akkauntingiz bormi?{' '}
          <Link to="/kirish" className="font-semibold text-[var(--text)] underline underline-offset-4">
            Kirish
          </Link>
        </>
      }
    >
      {user ? (
        <p className="mb-5 rounded-xl bg-[var(--accent-soft)] px-4 py-3 text-sm">
          Siz hozir {user.name} bo'lib kirgansiz. Yangi kompaniya ochsangiz, uning direktori bo'lib kirasiz.{' '}
          <Link to={homeForRole(user.role)} className="font-semibold underline underline-offset-4">
            Panelga qaytish
          </Link>
        </p>
      ) : null}
      <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
        <Field
          id="company-name"
          label="Kompaniya nomi"
          placeholder="Masalan: Kafe Bahor"
          value={form.companyName}
          onChange={update('companyName')}
          error={errors.companyName}
        />
        <SelectField
          id="company-industry"
          label="Sohasi"
          options={INDUSTRIES}
          value={form.industry}
          onChange={update('industry')}
        />
        <Field
          id="director-name"
          label="Direktor ismi"
          placeholder="Ism va familiya"
          value={form.directorName}
          onChange={update('directorName')}
          error={errors.directorName}
        />
        <Field
          id="signup-email"
          label="Email"
          type="email"
          autoComplete="email"
          placeholder="siz@kompaniya.uz"
          value={form.email}
          onChange={update('email')}
          error={errors.email}
        />
        <Field
          id="signup-password"
          label="Parol"
          type="password"
          autoComplete="new-password"
          placeholder="Kamida 6 belgi"
          value={form.password}
          onChange={update('password')}
          error={errors.password}
          hint="Parol kamida 6 belgidan iborat bo'lsin."
        />

        {error ? (
          <p role="alert" className="rounded-xl bg-[var(--danger-soft)] px-3 py-2 text-sm text-[var(--danger)]">
            {error}
          </p>
        ) : null}

        <Button type="submit" disabled={busy}>
          {busy ? 'Ochilmoqda...' : 'Kompaniya ochish'}
        </Button>
      </form>
    </AuthShell>
  );
}
