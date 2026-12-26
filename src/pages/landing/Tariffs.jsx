// Landing "Tariflar" bloki (bo'lim egasi: Mubina).
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Field, buttonClass } from '../../components/ui.jsx';
import { FREE_EMPLOYEE_LIMIT, PRO_PRICE_PER_EMPLOYEE, formatMoney } from '../../lib/data.js';
import { MAX_PAYMENT_PEOPLE, MIN_PRO_PEOPLE, monthlyPrice } from '../../lib/tariff.js';

const PLANS = [
  {
    name: 'Bepul',
    price: formatMoney(0),
    note: `${FREE_EMPLOYEE_LIMIT} kishigacha`,
    features: ['Kompaniya ochish', 'Vazifa berish va qabul qilish', `Jamoada ${FREE_EMPLOYEE_LIMIT} kishigacha`],
  },
  {
    name: 'Pro',
    price: formatMoney(PRO_PRICE_PER_EMPLOYEE),
    note: 'har xodimga, oyiga',
    features: ['Bepul tarifdagi hamma narsa', `${MIN_PRO_PEOPLE}-xodimdan boshlab kerak`, "To'lov barcha xodimlar uchun"],
  },
];

function Calculator() {
  const [input, setInput] = useState('12');
  // Faqat raqamlardan iborat matn son hisoblanadi ("2.5", "-3", "1e3" o'tmaydi).
  const people = /^\d+$/.test(input) ? Number(input) : null;
  const price = people !== null && people >= 1 ? monthlyPrice(people) : null;
  const invalid = input !== '' && price === null;

  return (
    <div className="grid gap-5 rounded-2xl border border-[var(--border)] bg-[var(--panel)] p-6 sm:grid-cols-2 sm:items-start">
      <Field
        id="tariff-people"
        label="Jamoada necha kishi? (direktor ham sanaladi)"
        inputMode="numeric"
        maxLength={4}
        value={input}
        onChange={(event) => setInput(event.target.value.trim())}
        error={invalid ? `1 dan ${MAX_PAYMENT_PEOPLE} gacha butun son yozing.` : undefined}
      />
      <div aria-live="polite" className="min-w-0">
        {price === null ? (
          <p className="text-sm text-[var(--muted)]">Summani ko'rish uchun xodimlar sonini yozing.</p>
        ) : (
          <>
            <p className="text-3xl font-extrabold tracking-tight text-[var(--accent)]">{formatMoney(price)}</p>
            <p className="mt-1 text-sm text-[var(--muted)]">
              {price === 0
                ? 'Bepul tarif yetadi.'
                : `oyiga: ${people} kishi × ${formatMoney(PRO_PRICE_PER_EMPLOYEE)}`}
            </p>
          </>
        )}
      </div>
    </div>
  );
}

export default function Tariffs() {
  return (
    <div className="flex flex-col gap-5">
      <div className="grid gap-5 sm:grid-cols-2">
        {PLANS.map((plan) => (
          <div key={plan.name} className="rounded-2xl border border-[var(--border)] bg-[var(--panel)] p-6">
            <h3 className="text-lg font-extrabold">{plan.name}</h3>
            <p className="mt-3 text-2xl font-extrabold tracking-tight">{plan.price}</p>
            <p className="text-sm text-[var(--muted)]">{plan.note}</p>
            <ul className="mt-4 flex flex-col gap-2 text-sm">
              {plan.features.map((feature) => (
                <li key={feature} className="flex gap-2">
                  <span aria-hidden="true" className="text-[var(--accent)]">✓</span>
                  <span>{feature}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <Calculator />

      <div className="flex flex-wrap items-center gap-3">
        <Link to="/kompaniya-ochish" className={buttonClass('primary')}>
          Bepul boshlash
        </Link>
        <p className="text-sm text-[var(--muted)]">Hozircha to'lov sinov rejimida: haqiqiy pul olinmaydi.</p>
      </div>
    </div>
  );
}
