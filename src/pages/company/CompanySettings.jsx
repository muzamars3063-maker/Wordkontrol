// Ismatilla: kompaniya sozlamalari.
import { useState } from 'react';
import { Button, Card, Field } from '../../components/ui.jsx';
import { useAuth } from '../../lib/auth.jsx';
import { logJournal, updateDocItem, useCollection } from '../../lib/store.js';

function SettingsForm({ user, company }) {
  const [name, setName] = useState(company.name);
  const [workStart, setWorkStart] = useState(company.workStart ?? '');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState(null);

  async function submit(event) {
    event.preventDefault();
    if (busy) return;
    const clean = name.trim();
    if (clean.length < 2) {
      setMessage({ bad: true, text: 'Kompaniya nomini yozing.' });
      return;
    }
    setBusy(true);
    setMessage(null);
    try {
      await updateDocItem('companies', company.id, { name: clean, workStart });
      await logJournal(user, 'settings_changed', `Sozlamalarni o'zgartirdi: ${clean}, ish boshlanishi ${workStart || "qo'yilmagan"}`, company.id);
      setMessage({ text: 'Saqlandi.' });
    } catch {
      setMessage({ bad: true, text: "Saqlanmadi. Internetni tekshirib, qayta urinib ko'ring." });
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-4">
      <Field id="company-title" label="Kompaniya nomi" maxLength={100} value={name} onChange={(event) => setName(event.target.value)} />
      <Field
        id="work-start"
        label="Ish boshlanadigan vaqt"
        hint="Shu vaqtdan keyin ish boshlagan odam panelda “Kech keldi” deb chiqadi. Bo'sh qolsa, hisoblanmaydi."
        type="time"
        value={workStart}
        onChange={(event) => setWorkStart(event.target.value)}
      />
      {message ? (
        <p
          role={message.bad ? 'alert' : 'status'}
          className={`rounded-xl px-3 py-2 text-sm ${message.bad ? 'bg-[var(--danger-soft)] text-[var(--danger)]' : 'bg-[var(--ok-soft)] text-[var(--ok)]'}`}
        >
          {message.text}
        </p>
      ) : null}
      <Button type="submit" disabled={busy} className="self-start">
        {busy ? 'Saqlanmoqda…' : 'Saqlash'}
      </Button>
    </form>
  );
}

export default function CompanySettings() {
  const { user } = useAuth();
  const { items, loading } = useCollection('companies', (item) => item.id === user.companyId);
  return (
    <div className="max-w-2xl space-y-6">
      <h1 className="text-3xl font-bold tracking-tight sm:text-[40px]">Sozlamalar</h1>
      {items[0] ? (
        <Card>
          <SettingsForm key={items[0].id} user={user} company={items[0]} />
        </Card>
      ) : (
        <p>{loading ? 'Yuklanmoqda…' : "Kompaniyani yuklab bo'lmadi. Sahifani yangilang."}</p>
      )}
    </div>
  );
}
