// Mubina — "Tariflar" landing bloki.

import { Link } from 'react-router-dom';
import { buttonClass } from '../ui.jsx';

const PLANS = [
  {
    name: 'Bepul',
    price: "0 so'm",
    note: 'Boshlash uchun',
    features: ['5 kishigacha (direktor bilan)', 'Vazifalar doskasi', 'Taymer va reyting', '1 kompaniya'],
    cta: 'Bepul boshlash',
    highlight: false,
  },
  {
    name: 'Pro',
    price: "15 000 so'm",
    note: 'har xodimga oyiga',
    features: ['Xodimlar soni cheksiz', 'Barcha bo\'limlar', 'Obuna muddati uzaytiriladi', 'Qo\'llab-quvvatlash'],
    cta: 'Pro olish',
    highlight: true,
  },
];

export default function Tariflar() {
  return (
    <div>
      <div className="grid gap-4 md:grid-cols-2">
        {PLANS.map((plan) => (
          <div
            key={plan.name}
            className={`flex flex-col rounded-2xl border p-6 shadow-sm ${
              plan.highlight
                ? 'border-[var(--accent)] bg-[var(--panel)]'
                : 'border-[var(--border)] bg-[var(--panel)]'
            }`}
          >
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-base font-bold">{plan.name}</h3>
              {plan.highlight ? (
                <span className="rounded-full bg-[var(--accent)] px-3 py-0.5 text-xs font-semibold text-[var(--on-accent)]">
                  Tavsiya
                </span>
              ) : null}
            </div>
            <p className="mt-3 text-3xl font-extrabold tracking-tight">{plan.price}</p>
            <p className="text-sm text-[var(--muted)]">{plan.note}</p>
            <ul className="mt-4 flex flex-1 flex-col gap-2 text-sm">
              {plan.features.map((feature) => (
                <li key={feature} className="flex items-start gap-2">
                  <span aria-hidden="true" className="text-[var(--accent)]">
                    ✓
                  </span>
                  {feature}
                </li>
              ))}
            </ul>
            <Link
              to="/kompaniya-ochish"
              className={buttonClass(plan.highlight ? 'primary' : 'outline', 'mt-6')}
            >
              {plan.cta}
            </Link>
          </div>
        ))}
      </div>

      <p className="mt-5 rounded-2xl bg-[var(--panel-soft)] p-4 text-sm leading-relaxed text-[var(--muted)]">
        <span className="font-semibold text-[var(--text)]">Himoyada to'lov sinov rejimida:</span> ekranda
        &quot;Sinov to'lovi&quot; deb yoziladi, haqiqiy pul olinmaydi, karta raqami so'ralmaydi.
        Admin to'lovni tasdiqlagach obuna muddati uzayadi va hamma ishlashda davom etadi.
      </p>
    </div>
  );
}
