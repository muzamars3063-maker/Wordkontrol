import { useCallback, useEffect, useState } from 'react';
import { ADMIN_MENU } from '../../components/admin/AdminLayout.jsx';
import { Button } from '../../components/ui.jsx';
import {
  FREE_EMPLOYEE_LIMIT,
  PLAN_LABELS,
  PRO_PRICE_PER_EMPLOYEE,
  formatDate,
  formatMoney,
  loadOverview,
} from '../../lib/data.js';

function StatCard({ label, value, hint }) {
  return (
    <div className="rounded-2xl border border-[var(--border)] bg-[var(--panel)] p-5 shadow-sm">
      <p className="text-xs font-semibold uppercase tracking-wide text-[var(--muted)]">{label}</p>
      <p className="mt-2 text-3xl font-extrabold tracking-tight">{value}</p>
      {hint ? <p className="mt-1 text-xs text-[var(--muted)]">{hint}</p> : null}
    </div>
  );
}

export default function AdminOverview() {
  const [overview, setOverview] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setOverview(await loadOverview());
    } catch {
      setError("Ma'lumotlarni yuklab bo'lmadi. Qayta urinib ko'ring.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  if (loading) {
    return <p className="text-sm text-[var(--muted)]">Ma'lumotlar yuklanmoqda...</p>;
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--panel)] p-6 text-center">
        <p className="text-sm text-[var(--danger)]">{error}</p>
        <Button className="mt-4" onClick={load}>
          Qayta yuklash
        </Button>
      </div>
    );
  }

  if (!overview) return null;

  const { totals, companies, demo } = overview;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Umumiy holat</h1>
          <p className="mt-1 text-sm text-[var(--muted)]">
            Kompaniyalar, odamlar, vazifalar va oylik tushum bo'yicha umumiy ko'rsatkichlar.
          </p>
        </div>
        <div className="flex items-center gap-2">
          {demo ? (
            <span className="rounded-full bg-[var(--accent-soft)] px-3 py-1 text-xs font-semibold text-[var(--accent)]">
              Demo ma'lumotlar
            </span>
          ) : null}
          <Button variant="outline" className="px-3 py-1.5 text-sm" onClick={load}>
            Yangilash
          </Button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Kompaniyalar"
          value={totals.companies}
          hint={`${totals.freeCompanies} bepul · ${totals.proCompanies} Pro`}
        />
        <StatCard label="Odamlar" value={totals.people} hint="Barcha foydalanuvchilar" />
        <StatCard label="Vazifalar" value={totals.tasks} hint="Barcha kompaniyalar bo'yicha" />
        <StatCard
          label="Oylik tushum"
          value={formatMoney(totals.monthlyRevenue)}
          hint={`Pro: har xodimga ${formatMoney(PRO_PRICE_PER_EMPLOYEE)}`}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.5fr_1fr]">
        <section className="rounded-2xl border border-[var(--border)] bg-[var(--panel)] p-5 shadow-sm">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-base font-bold">So'nggi kompaniyalar</h2>
            <span className="text-xs text-[var(--muted)]">Jami {companies.length} ta</span>
          </div>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[540px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[var(--border)] text-xs uppercase tracking-wide text-[var(--muted)]">
                  <th className="py-2 pr-3 font-semibold">Kompaniya</th>
                  <th className="py-2 pr-3 font-semibold">Direktor</th>
                  <th className="py-2 pr-3 font-semibold">Odamlar</th>
                  <th className="py-2 pr-3 font-semibold">Tarif</th>
                  <th className="py-2 font-semibold">Ochilgan</th>
                </tr>
              </thead>
              <tbody>
                {companies.slice(0, 8).map((company) => (
                  <tr key={company.id} className="border-b border-[var(--border)] last:border-0">
                    <td className="py-3 pr-3">
                      <p className="font-semibold">{company.name}</p>
                      <p className="text-xs text-[var(--muted)]">{company.industry ?? '—'}</p>
                    </td>
                    <td className="py-3 pr-3 text-[var(--muted)]">{company.directorName ?? '—'}</td>
                    <td className="py-3 pr-3">{company.people}</td>
                    <td className="py-3 pr-3">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          company.plan === 'pro'
                            ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                            : 'bg-[var(--panel-soft)] text-[var(--muted)]'
                        }`}
                      >
                        {PLAN_LABELS[company.plan] ?? company.plan}
                      </span>
                    </td>
                    <td className="py-3 text-[var(--muted)]">{formatDate(company.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <div className="flex flex-col gap-4">
          <section className="rounded-2xl border border-[var(--border)] bg-[var(--panel)] p-5 shadow-sm">
            <h2 className="text-base font-bold">Obuna va to'lov</h2>
            <dl className="mt-4 flex flex-col gap-3 text-sm">
              <div className="flex items-start justify-between gap-3">
                <dt className="text-[var(--muted)]">Bepul</dt>
                <dd className="text-right font-semibold">{FREE_EMPLOYEE_LIMIT} kishigacha · 0 so'm</dd>
              </div>
              <div className="flex items-start justify-between gap-3">
                <dt className="text-[var(--muted)]">Pro</dt>
                <dd className="text-right font-semibold">
                  Har xodimga {formatMoney(PRO_PRICE_PER_EMPLOYEE)}/oy
                </dd>
              </div>
              <div className="flex items-start justify-between gap-3">
                <dt className="text-[var(--muted)]">Hozir</dt>
                <dd className="text-right font-semibold">
                  {totals.proCompanies} Pro · {totals.freeCompanies} bepul
                </dd>
              </div>
            </dl>
            <p className="mt-4 rounded-xl bg-[var(--panel-soft)] p-3 text-xs leading-relaxed text-[var(--muted)]">
              Himoyada to'lov sinov rejimida: haqiqiy pul olinmaydi, karta raqami so'ralmaydi.
              Kompaniyalar va to'lovlar bo'limini Mubina to'ldiradi.
            </p>
          </section>

          <section className="rounded-2xl border border-[var(--border)] bg-[var(--panel)] p-5 shadow-sm">
            <h2 className="text-base font-bold">Admin panel bo'limlari</h2>
            <ul className="mt-3 flex flex-col divide-y divide-[var(--border)] text-sm">
              {ADMIN_MENU.map((item) => (
                <li key={item.to} className="flex items-center justify-between gap-3 py-2">
                  <span>{item.label}</span>
                  <span className="text-xs text-[var(--muted)]">{item.owner}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
}
