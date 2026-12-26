// To'lov yuborish formasi (bo'lim egasi: Mubina).
import { useRef, useState } from 'react';
import { Button, Field, SelectField } from '../../components/ui.jsx';
import { formatMoney } from '../../lib/data.js';
import { RECEIPT_MAX_LENGTH, receiptError } from '../../lib/billing.js';
import { MAX_PAYMENT_MONTHS, MAX_PAYMENT_PEOPLE, MIN_PRO_PEOPLE, paymentAmount } from '../../lib/tariff.js';

const MONTHS = Array.from({ length: MAX_PAYMENT_MONTHS }, (_, index) => String(index + 1));

export default function PaymentForm({ memberCount, paidSeats, onSubmit, onCancel }) {
  const minPeople = Math.max(MIN_PRO_PEOPLE, memberCount);
  const [months, setMonths] = useState('1');
  const [people, setPeople] = useState(String(Math.max(minPeople, paidSeats ?? 0)));
  const [receipt, setReceipt] = useState('');
  const [touched, setTouched] = useState(false);
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);
  // Holat yangilanishidan tezroq ikkinchi bosishni to'xtatadi.
  const locked = useRef(false);

  const count = /^\d+$/.test(people) ? Number(people) : null;
  const amount = paymentAmount(count, Number(months), memberCount);
  const receiptProblem = receiptError(receipt);

  async function handleSubmit(event) {
    event.preventDefault();
    setTouched(true);
    setError('');
    if (locked.current || amount === null || receiptProblem) return;

    locked.current = true;
    setSending(true);
    try {
      await onSubmit({ months: Number(months), people: count, receipt });
    } catch (problem) {
      setError(problem.message);
      locked.current = false;
      setSending(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4 rounded-2xl border border-[var(--border)] bg-[var(--panel)] p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-extrabold">To'lov yuborish</h2>
        <span className="rounded-full bg-[var(--accent-soft)] px-3 py-1 text-xs font-bold text-[var(--accent)]">Sinov to'lovi</span>
      </div>
      <p className="text-sm text-[var(--muted)]">Haqiqiy pul olinmaydi va karta raqami so'ralmaydi.</p>

      <div className="grid gap-4 sm:grid-cols-2">
        <SelectField id="payment-plan" label="Tarif" options={['Pro']} defaultValue="Pro" />
        <SelectField id="payment-months" label="Necha oy" options={MONTHS} value={months} onChange={(event) => setMonths(event.target.value)} />
        <Field
          id="payment-people"
          label="Xodimlar soni"
          inputMode="numeric"
          maxLength={3}
          value={people}
          onChange={(event) => setPeople(event.target.value.trim())}
          error={
            amount !== null
              ? undefined
              : minPeople > MAX_PAYMENT_PEOPLE
                ? `${MAX_PAYMENT_PEOPLE} kishidan katta jamoa uchun admin bilan bog'laning.`
                : `${minPeople} dan ${MAX_PAYMENT_PEOPLE} gacha butun son yozing.`
          }
          hint={`Hozir jamoada ${memberCount} kishi`}
        />
        <Field
          id="payment-receipt"
          label="Chek raqami"
          maxLength={RECEIPT_MAX_LENGTH}
          autoComplete="off"
          value={receipt}
          onChange={(event) => setReceipt(event.target.value)}
          error={touched && receiptProblem ? receiptProblem : undefined}
        />
      </div>

      <div aria-live="polite" className="rounded-xl bg-[var(--panel-soft)] p-4">
        <p className="text-sm text-[var(--muted)]">Jami summa</p>
        <p className="break-words text-2xl font-extrabold tracking-tight">{amount === null ? '—' : formatMoney(amount)}</p>
      </div>

      {paidSeats && count > paidSeats ? (
        <p className="text-sm text-[var(--muted)]">O'rin ko'paygani uchun qolgan to'langan kunlar mutanosib qisqaradi.</p>
      ) : null}
      {paidSeats && count && count < paidSeats ? (
        <p className="text-sm font-medium text-[var(--danger)]">Diqqat: o'rin {paidSeats} tadan {count} taga kamayadi, qolgan kunlar ko'paymaydi.</p>
      ) : null}
      {error ? (
        <p role="alert" className="text-sm text-[var(--danger)]">{error}</p>
      ) : null}

      <div className="flex flex-wrap gap-3">
        <Button type="submit" disabled={sending}>{sending ? 'Yuborilmoqda...' : 'Yuborish'}</Button>
        <Button variant="outline" onClick={onCancel} disabled={sending}>Bekor qilish</Button>
      </div>
    </form>
  );
}
