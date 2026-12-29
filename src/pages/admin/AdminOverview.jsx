import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Badge, Button, Pagination, buttonClass } from '../../components/ui.jsx';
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
  const variant = badgeTone === 'ok' ? 'success' : badgeTone === 'accent' ? 'accent' : 'error';

  return (
    <div className="rounded-[16px] border border-[var(--border)] bg-[var(--panel)] p-6">
      <div className="flex items-center justify-between gap-2">
        <p className="text-[12px] font-medium text-[var(--text-secondary)]">{label}</p>
        <span className="text-[var(--muted)]">{icon}</span>
      </div>
      <div className="mt-4 flex items-end justify-between gap-2">
        <p className="text-2xl font-bold tracking-tight text-[var(--text)] sm:text-[32px] sm:leading-none">
          {value}
        </p>
        {badge ? (
          <Badge variant={variant} className="shrink-0">
            {badge}
          </Badge>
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
  const [query, setQuery] = useState('');
  const [planFilter, setPlanFilter] = useState('all');
  const [page, setPage] = useState(1);
  const pageSize = 6;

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

  const filteredCompanies = companies.filter((company) => {
    if (planFilter !== 'all' && company.plan !== planFilter) return false;
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return [company.name, company.industry, company.directorName]
      .filter(Boolean)
      .join(' ')
      .toLowerCase()
      .includes(q);
  });
  const totalPages = Math.max(1, Math.ceil(filteredCompanies.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const pagedCompanies = filteredCompanies.slice((safePage - 1) * pageSize, safePage * pageSize);

  return (
    <div className="flex flex-col gap-8">
      {/* Main Heading */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-[var(--text)] sm:text-[40px] sm:leading-[1.15]">
            Umumiy holat
          </h1>
          <p className="mt-2 text-sm text-[var(--text-secondary)] sm:text-base">
            Kompaniyalar, odamlar, vazifalar va oylik tushum bo'yicha real-vaqt ko'rsatkichlar.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          {demo ? (
            <span className="rounded-[10px] border border-[#6366F1]/30 bg-[var(--accent-soft)] px-2.5 py-1.5 text-xs font-semibold text-[#a5b4fc]">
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
                        ? 'linear-gradient(180deg, #818cf8 0%, #6366F1 100%)'
                        : '#252547',
                    boxShadow: idx === peakIndex ? '0 0 22px rgba(99, 102, 241, 0.45)' : 'none',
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
            <Link to="/vazifalar/royxat" className="text-xs font-semibold text-[#a5b4fc] hover:underline">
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

      {/* Faol kompaniyalar jadvali + search/filter + pagination */}
      <section className="overflow-hidden rounded-[16px] border border-[var(--border)] bg-[var(--panel)]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] px-6 py-4">
          <h2 className="text-[18px] font-semibold text-[var(--text)]">Faol kompaniyalar</h2>
          <div className="flex flex-wrap items-center gap-2">
            <input
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
              placeholder="Kompaniya qidirish..."
              className="h-9 rounded-[10px] border border-[var(--border)] bg-[var(--bg-secondary)] px-3 text-sm text-[var(--text)] outline-none placeholder:text-[var(--muted)] focus:border-[var(--accent)]"
            />
            <select
              aria-label="Tarif filtri"
              value={planFilter}
              onChange={(e) => {
                setPlanFilter(e.target.value);
                setPage(1);
              }}
              className="h-9 rounded-[10px] border border-[var(--border)] bg-[var(--panel-soft)] px-3 text-sm text-[var(--text)] outline-none focus:border-[var(--accent)]"
            >
              <option value="all">Barcha tariflar</option>
              <option value="pro">Pro</option>
              <option value="free">Bepul</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[600px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[var(--border)] bg-[var(--bg-secondary)] text-[12px] font-medium uppercase tracking-wider text-[var(--muted)]">
                <th className="px-6 py-3.5">Kompaniya</th>
                <th className="px-6 py-3.5">Direktor</th>
                <th className="px-6 py-3.5">Odamlar</th>
                <th className="px-6 py-3.5">Tarif</th>
                <th className="px-6 py-3.5">Ochilgan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              {pagedCompanies.map((company) => (
                <tr key={company.id} className="transition hover:bg-[var(--panel-soft)]/60">
                  <td className="px-6 py-4">
                    <p className="font-semibold text-[var(--text)]">{company.name}</p>
                    <p className="text-xs text-[var(--muted)]">{company.industry ?? '—'}</p>
                  </td>
                  <td className="px-6 py-4 text-[var(--text-secondary)]">{company.directorName ?? '—'}</td>
                  <td className="px-6 py-4 font-medium text-[var(--text)]">{company.people}</td>
                  <td className="px-6 py-4">
                    <Badge variant={company.plan === 'pro' ? 'success' : 'neutral'}>
                      {PLAN_LABELS[company.plan] ?? company.plan}
                    </Badge>
                  </td>
                  <td className="px-6 py-4 text-[var(--muted)]">{formatDate(company.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Pagination
          page={safePage}
          totalPages={totalPages}
          totalItems={filteredCompanies.length}
          pageSize={pageSize}
          onPageChange={setPage}
        />
      </section>
    </div>
  );
}
