// Obuna sahifasi (bo'lim egasi: Mubina). Faqat direktor ko'radi: yo'lni RequireRole bilan yoping.
import { useCallback, useEffect, useState } from 'react';
import { Button } from '../../components/ui.jsx';
import { useAuth } from '../../lib/auth.jsx';
import { loadBilling, submitPayment } from '../../lib/billing.js';
import { PLAN_LABELS, formatMoney } from '../../lib/data.js';
import { getTariffState, monthlyPrice, toDate } from '../../lib/tariff.js';
import PaymentForm from './PaymentForm.jsx';

const REASONS = {
  stopped: "Kompaniya to'xtatilgan. Ma'lumotlarni faqat ko'rish mumkin.",
  expired: "Obuna muddati tugagan yoki to'lanmagan. Yangi odam va vazifa qo'shib bo'lmaydi.",
  'over-limit': "Bepul tarifdagi 5 kishidan oshib ketdingiz. Yangi odam va vazifa qo'shib bo'lmaydi.",
  'over-seats': "Jamoa to'langan o'rindan ko'p. Yangi odam va vazifa qo'shib bo'lmaydi.",
  unknown: "Kompaniya ma'lumoti to'liq emas.",
};

const STATUSES = { pending: 'Kutilmoqda', approved: 'Tasdiqlandi', rejected: 'Rad etildi' };

// Muddat hisob bilan bir xil bo'lishi uchun Toshkent vaqtida ko'rsatiladi.
function tashkentDate(value) {
  const date = toDate(value);
  return date ? date.toLocaleDateString('ru-RU', { timeZone: 'Asia/Tashkent' }) : '—';
}

function Stat({ label, value }) {
  return (
    <div className="min-w-0 rounded-xl bg-[var(--panel-soft)] p-4">
      <p className="text-sm text-[var(--muted)]">{label}</p>
      <p className="mt-1 break-words text-xl font-extrabold tracking-tight">{value}</p>
    </div>
  );
}

function Message({ children }) {
  return <p className="p-8 text-center text-sm text-[var(--muted)]">{children}</p>;
}

export default function Subscription() {
  const { user } = useAuth();
  const [view, setView] = useState({ status: 'loading', data: null });
  const [formOpen, setFormOpen] = useState(false);

  const refresh = useCallback(async () => {
    try {
      const data = await loadBilling(user?.companyId);
      setView({ status: data ? 'ready' : 'empty', data });
    } catch {
      setView({ status: 'error', data: null });
    }
  }, [user?.companyId]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  if (view.status === 'loading') return <Message>Yuklanmoqda...</Message>;
  if (view.status === 'empty') return <Message>Kompaniya topilmadi.</Message>;
  if (view.status === 'error') {
    return (
      <div className="p-8 text-center">
        <p role="alert" className="mb-4 text-sm text-[var(--danger)]">Ma'lumotni yuklab bo'lmadi.</p>
        <Button variant="outline" onClick={refresh}>Qayta urinish</Button>
      </div>
    );
  }

  const { company, payments, paymentsError } = view.data;
  const state = getTariffState(company);
  const pending = payments.some((item) => item.status === 'pending');
  // Pro'da to'langan o'rinlar, aks holda jamoadagi odamlar uchun narx.
  const paidSeats = state.plan === 'pro' && company.seats ? company.seats : null;
  const price = monthlyPrice(paidSeats ?? company.memberCount);

  async function handleSubmit(payment) {
    await submitPayment(user.companyId, payment);
    await refresh();
    setFormOpen(false);
  }

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-5 px-5 py-8">
      <header>
        <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Obuna</h1>
        <p className="mt-1 break-words text-sm text-[var(--muted)]">{company.name}</p>
      </header>

      <section className="rounded-2xl border border-[var(--border)] bg-[var(--panel)] p-5 sm:p-6">
        <div className="grid gap-3 sm:grid-cols-2">
          <Stat label="Tarif" value={PLAN_LABELS[state.plan]} />
          <Stat label="Xodimlar" value={paidSeats ? `${company.memberCount} kishi / ${paidSeats} o'rin` : `${company.memberCount} kishi`} />
          <Stat label={state.plan === 'free' && price > 0 ? 'Oylik summa (Pro)' : 'Oylik summa'} value={price === null ? '—' : formatMoney(price)} />
          <Stat label="To'langan muddat" value={state.plan === 'pro' ? `${tashkentDate(company.paidUntil)} gacha` : company.plan === 'pro' && toDate(company.paidUntil) ? `${tashkentDate(company.paidUntil)} da tugagan` : '—'} />
        </div>

        {state.reason ? (
          <p role="alert" className="mt-4 rounded-xl bg-[var(--accent-soft)] p-4 text-sm font-medium">{REASONS[state.reason]}</p>
        ) : null}
        {pending ? (
          <p className="mt-4 text-sm font-medium">To'lov yuborilgan, admin tasdiqlashini kuting.</p>
        ) : null}
        {!pending && !formOpen && company.active !== false && !paymentsError ? (
          <Button className="mt-5" onClick={() => setFormOpen(true)}>Uzaytirish</Button>
        ) : null}
      </section>

      {formOpen && !pending ? (
        <PaymentForm
          memberCount={company.memberCount}
          paidSeats={state.plan === 'pro' ? company.seats : null}
          onSubmit={handleSubmit}
          onCancel={() => setFormOpen(false)}
        />
      ) : null}

      <section className="rounded-2xl border border-[var(--border)] bg-[var(--panel)] p-5 sm:p-6">
        <h2 className="text-lg font-extrabold">To'lovlar tarixi</h2>
        {paymentsError ? (
          <p role="alert" className="mt-3 text-sm text-[var(--danger)]">To'lovlarni yuklab bo'lmadi.</p>
        ) : payments.length === 0 ? (
          <p className="mt-3 text-sm text-[var(--muted)]">Hali to'lov yuborilmagan.</p>
        ) : (
          <ul className="mt-3 divide-y divide-[var(--border)]">
            {payments.map((payment) => (
              <li key={payment.id} className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm">
                <div className="min-w-0">
                  <p className="font-semibold">{formatMoney(payment.amount)}</p>
                  <p className="break-all text-[var(--muted)]">
                    {payment.people} kishi, {payment.months} oy, chek {payment.receipt}
                  </p>
                  {payment.status === 'rejected' && payment.rejectReason ? (
                    <p className="break-words text-[var(--danger)]">Sabab: {payment.rejectReason}</p>
                  ) : null}
                </div>
                <span className="rounded-full border border-[var(--border)] px-3 py-1 text-xs font-semibold">
                  {STATUSES[payment.status] ?? payment.status}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
