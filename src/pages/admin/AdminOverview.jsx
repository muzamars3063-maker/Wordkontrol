import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Button, buttonClass } from '../../components/ui.jsx';
import {
  PLAN_LABELS,
  PRO_PRICE_PER_EMPLOYEE,
  formatDate,
  formatMoney,
  loadOverview,
} from '../../lib/data.js';

const CHART_BARS = [38, 52, 46, 61, 68, 57, 76, 82, 65, 79, 92, 74];
const ALERT_BARS = [18, 26, 22, 34, 48, 29, 24, 38, 55, 31, 41, 20];

function StatCard({ label, value, badge, badgeTone = 'ok', icon }) {
  const tone =
    badgeTone === 'ok'
      ? 'border-emerald-500/25 bg-emerald-500/15 text-emerald-400'
      : badgeTone === 'accent'
        ? 'border-[#635bff]/30 bg-[#635bff]/15 text-[#a9a4ff]'
        : 'border-rose-500/25 bg-rose-500/15 text-rose-400';

  return (
    <div className="rounded-xl border border-[var(--border)] bg-[var(--panel)] p-5">
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-medium text-[var(--muted)]">{label}</p>
        <span className="text-[var(--muted)]">{icon}</span>
      </div>
      <div className="mt-3 flex items-end justify-between gap-2">
        <p className="text-2xl font-extrabold tracking-tight text-[var(--text)] sm:text-3xl">
          {value}
        </p>
        {badge ? (
          <span className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${tone}`}>
            {badge}
          </span>
        ) : null}
      </div>
    </div>
  );
}

export default function AdminOverview() {
  const [overview, setOverview] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [chartMode, setChartMode] = useState('activity');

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
    return (
      <div className="flex flex-col gap-5">
        <div className="h-12 w-72 animate-pulse rounded-lg bg-[var(--panel)]" />
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="h-28 animate-pulse rounded-xl border border-[var(--border)] bg-[var(--panel)]" />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl border border-[var(--border)] bg-[var(--panel)] p-6 text-center">
        <p className="text-sm text-rose-400">{error}</p>
        <Button className="mt-4" onClick={load}>
          Qayta yuklash
        </Button>
      </div>
    );
  }

  if (!overview) return null;

  const { totals, companies, demo } = overview;
  const bars = chartMode === 'activity' ? CHART_BARS : ALERT_BARS;
  const peakIndex = chartMode === 'activity' ? 10 : 8;
  const proShare = totals.companies > 0 ? Math.round((totals.proCompanies / totals.companies) * 100) : 0;

  return (
    <div className="flex flex-col gap-6">
      {/* Vektor-uslubidagi bosh qism */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[var(--text)] sm:text-3xl">
            Umumiy holat
          </h1>
          <p className="mt-1 text-sm text-[var(--muted)]">
            Kompaniyalar, odamlar, vazifalar va oylik tushum bo'yicha real-vaqt ko'rsatkichlar.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          {demo ? (
            <span className="rounded-lg border border-[var(--accent)]/30 bg-[var(--accent-soft)] px-2.5 py-1.5 text-xs font-semibold text-[#b4b0ff]">
              Demo rejim
            </span>
          ) : null}
          <Button variant="outline" className="px-3.5 py-2 text-xs sm:text-sm" onClick={load}>
            Yangilash
          </Button>
          <Link to="/vazifalar" className={buttonClass('primary', 'px-4 py-2 text-xs sm:text-sm')}>
            + Vazifalar doskasi
          </Link>
        </div>
      </div>

      {/* 4 ta KPI karta */}
      <div className="grid gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Kompaniyalar"
          value={totals.companies}
          badge={`${proShare}% Pro`}
          badgeTone="ok"
          icon={
            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
              <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
            </svg>
          }
        />
        <StatCard
          label="Odamlar"
          value={totals.people}
          badge="Faol"
          badgeTone="accent"
          icon={
            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
              <circle cx="9" cy="7" r="4" />
            </svg>
          }
        />
        <StatCard
          label="Vazifalar"
          value={totals.tasks}
          badge="Doskada"
          badgeTone="ok"
          icon={
            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
              <circle cx="12" cy="12" r="9" />
              <path d="M12 7v5l3 2" />
            </svg>
          }
        />
        <StatCard
          label="Oylik tushum"
          value={formatMoney(totals.monthlyRevenue).replace(" so'm", '')}
          badge={`${formatMoney(PRO_PRICE_PER_EMPLOYEE)}/xodim`}
          badgeTone="ok"
          icon={
            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
              <rect x="2" y="5" width="20" height="14" rx="2" />
              <path d="M2 10h20" />
            </svg>
          }
        />
      </div>

      {/* O'rta qator: Bar Chart + So'nggi faollik */}
      <div className="grid gap-4 lg:grid-cols-[1.65fr_1fr]">
        <section className="rounded-xl border border-[var(--border)] bg-[var(--panel)] p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-[var(--text)]">Vazifalar faolligi</h2>
              <p className="mt-0.5 text-xs text-[var(--muted)]">
                So'nggi 24 soat davomida doskadagi harakatlar dinamikasi
              </p>
            </div>
            <div className="flex items-center gap-4 border-b border-[var(--border)] text-xs font-semibold">
              <button
                type="button"
                onClick={() => setChartMode('activity')}
                className={`-mb-px border-b-2 pb-1.5 transition ${
                  chartMode === 'activity'
                    ? 'border-[var(--accent)] text-[var(--text)]'
                    : 'border-transparent text-[var(--muted)] hover:text-[var(--text)]'
                }`}
              >
                Faollik
              </button>
              <button
                type="button"
                onClick={() => setChartMode('alerts')}
                className={`-mb-px border-b-2 pb-1.5 transition ${
                  chartMode === 'alerts'
                    ? 'border-[var(--accent)] text-[var(--text)]'
                    : 'border-transparent text-[var(--muted)] hover:text-[var(--text)]'
                }`}
              >
                Kechikish
              </button>
            </div>
          </div>

          <div className="mt-5 rounded-xl border border-[var(--border)] bg-[var(--bg)]/60 p-4">
            <div className="flex h-48 items-end gap-2 sm:gap-3">
              {bars.map((height, idx) => (
                <div
                  key={idx}
                  className="flex-1 rounded-t-md transition-all duration-300"
                  style={{
                    height: `${height}%`,
                    background:
                      idx === peakIndex
                        ? 'linear-gradient(180deg, #746cff 0%, #5b52f5 100%)'
                        : '#2a2658',
                    boxShadow: idx === peakIndex ? '0 0 22px rgba(99, 91, 255, 0.45)' : 'none',
                  }}
                />
              ))}
            </div>
          </div>

          <div className="mt-3 flex items-center justify-between text-[11px] font-medium text-[var(--muted)]">
            <span>00:00</span>
            <span>06:00</span>
            <span>12:00</span>
            <span>18:00</span>
            <span>Hozir</span>
          </div>
        </section>

        <section className="rounded-xl border border-[var(--border)] bg-[var(--panel)] p-5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-bold text-[var(--text)]">So'nggi faollik</h2>
            <Link to="/vazifalar/royxat" className="text-xs font-semibold text-[#9a95ff] hover:underline">
              Barchasi
            </Link>
          </div>
          <ul className="mt-4 flex flex-col gap-4 text-sm">
            {[
              { dot: '#34d399', title: 'Oshxona shabloni yangilandi', meta: 'Muhammadsoli · 12 daqiqa oldin' },
              { dot: '#746cff', title: 'Yangi Pro kompaniya qo\'shildi', meta: 'Kafedra IT · 1 soat oldin' },
              { dot: '#f87171', title: 'Kechikkan vazifa aniqlandi', meta: 'Avto-nazorat · 3 soat oldin' },
              { dot: '#34d399', title: 'Firestore qoidalari himoyalangan', meta: 'Tizim · 6 soat oldin' },
            ].map((item) => (
              <li key={item.title} className="flex items-start gap-3">
                <span
                  aria-hidden="true"
                  className="mt-1.5 h-2 w-2 shrink-0 rounded-full"
                  style={{ backgroundColor: item.dot }}
                />
                <div className="min-w-0">
                  <p className="truncate font-semibold text-[var(--text)]">{item.title}</p>
                  <p className="mt-0.5 text-xs text-[var(--muted)]">{item.meta}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>
      </div>

      {/* Faol kompaniyalar jadvali */}
      <section className="overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--panel)]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] px-5 py-4">
          <h2 className="text-base font-bold text-[var(--text)]">Faol kompaniyalar</h2>
          <span className="text-xs text-[var(--muted)]">Jami {companies.length} ta</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[600px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[var(--border)] bg-[var(--bg)]/60 text-[11px] uppercase tracking-wider text-[var(--muted)]">
                <th className="px-5 py-3 font-semibold">Kompaniya</th>
                <th className="px-5 py-3 font-semibold">Direktor</th>
                <th className="px-5 py-3 font-semibold">Odamlar</th>
                <th className="px-5 py-3 font-semibold">Tarif</th>
                <th className="px-5 py-3 font-semibold">Ochilgan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              {companies.slice(0, 8).map((company) => (
                <tr key={company.id} className="transition hover:bg-[var(--panel-soft)]/50">
                  <td className="px-5 py-3.5">
                    <p className="font-semibold text-[var(--text)]">{company.name}</p>
                    <p className="text-xs text-[var(--muted)]">{company.industry ?? '—'}</p>
                  </td>
                  <td className="px-5 py-3.5 text-[var(--muted)]">{company.directorName ?? '—'}</td>
                  <td className="px-5 py-3.5 font-medium text-[var(--text)]">{company.people}</td>
                  <td className="px-5 py-3.5">
                    <span
                      className={`inline-flex rounded-md border px-2.5 py-0.5 text-[11px] font-bold ${
                        company.plan === 'pro'
                          ? 'border-emerald-500/25 bg-emerald-500/15 text-emerald-400'
                          : 'border-[var(--border)] bg-[var(--panel-soft)] text-[var(--muted)]'
                      }`}
                    >
                      {PLAN_LABELS[company.plan] ?? company.plan}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-[var(--muted)]">{formatDate(company.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
