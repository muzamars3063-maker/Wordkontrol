import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { RefreshCw } from 'lucide-react';
import {
  Avatar,
  Badge,
  Button,
  Card,
  EmptyState,
  Pagination,
  SearchField,
  Table,
  Tabs,
  buttonClass,
} from '../../components/ui.jsx';
import { PLAN_LABELS, formatDate, formatDateTime, formatMoney, loadOverview } from '../../lib/data.js';
import { useCollection } from '../../lib/store.js';

const PAGE_SIZE = 6;
const PLAN_TABS = [
  { value: 'all', label: 'Hammasi' },
  { value: 'pro', label: 'Pro' },
  { value: 'free', label: 'Bepul' },
];

const COLUMNS = [
  {
    key: 'name',
    label: 'Kompaniya',
    render: (row) => (
      <div>
        <p className="font-medium">{row.name}</p>
        <p className="text-xs text-[var(--faint)]">{row.industry ?? '—'}</p>
      </div>
    ),
  },
  { key: 'directorName', label: 'Direktor', render: (row) => <span className="text-[var(--muted)]">{row.directorName ?? '—'}</span> },
  { key: 'people', label: 'Odamlar' },
  {
    key: 'plan',
    label: 'Tarif',
    render: (row) => <Badge tone={row.plan === 'pro' ? 'accent' : 'neutral'}>{PLAN_LABELS[row.plan] ?? row.plan}</Badge>,
  },
  { key: 'createdAt', label: 'Ochilgan', render: (row) => <span className="text-[var(--muted)]">{formatDate(row.createdAt)}</span> },
];

function Stat({ label, value, hint }) {
  return (
    <Card>
      <p className="text-xs font-medium text-[var(--muted)]">{label}</p>
      <p className="mt-2 text-[28px] font-semibold leading-tight tracking-tight">{value}</p>
      <p className="mt-1 text-xs text-[var(--faint)]">{hint}</p>
    </Card>
  );
}

export default function AdminOverview() {
  const [overview, setOverview] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  // Qidiruv manzilda turadi: headerdagi qidiruv ham shu ro'yxatni filtrlaydi.
  const [params, setParams] = useSearchParams();
  const search = params.get('q') ?? '';
  const [plan, setPlan] = useState('all');
  const [page, setPage] = useState(1);
  const { items: journal } = useCollection('journals');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setOverview(await loadOverview());
    } catch {
      setError("Ma'lumotlarni yuklab bo'lmadi. Internetni tekshirib, qayta urinib ko'ring.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);
  useEffect(() => setPage(1), [search, plan]);

  const setSearch = (text) => setParams(text ? { q: text } : {}, { replace: true });

  if (error) {
    return (
      <Card>
        <EmptyState title="Yuklanmadi" text={error} action={<Button onClick={load}>Qayta yuklash</Button>} />
      </Card>
    );
  }
  if (!overview) return <p className="text-sm text-[var(--muted)]">Ma'lumotlar yuklanmoqda...</p>;

  const { totals, companies, demo } = overview;
  const text = search.trim().toLowerCase();
  const rows = companies.filter(
    (item) =>
      (plan === 'all' || item.plan === plan) &&
      (!text || `${item.name} ${item.directorName ?? ''} ${item.industry ?? ''}`.toLowerCase().includes(text))
  );
  const pages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  const current = Math.min(page, pages);
  const activity = [...journal].sort((a, b) => (Date.parse(b.createdAt) || 0) - (Date.parse(a.createdAt) || 0)).slice(0, 6);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-[28px] font-bold leading-tight tracking-tight sm:text-[40px]">Umumiy holat</h1>
          <p className="mt-2 text-sm text-[var(--muted)]">
            Butun sayt bo'yicha raqamlar{demo ? " (namuna ma'lumot)" : ''}
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={load} disabled={loading}>
            <RefreshCw size={16} aria-hidden="true" />
            Yangilash
          </Button>
          <Link to="/admin/kompaniyalar" className={buttonClass()}>
            To'lovlarni ko'rish
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Kompaniyalar" value={totals.companies} hint={`${totals.proCompanies} faol Pro, ${totals.freeCompanies} bepul`} />
        <Stat label="Odamlar" value={totals.people} hint="Hamma foydalanuvchilar" />
        <Stat label="Vazifalar" value={totals.tasks} hint="Hamma kompaniyalarda" />
        <Stat label="Oylik tushum" value={formatMoney(totals.monthlyRevenue)} hint="Faol Pro obunalar" />
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <Card title="Kompaniyalar" action={<Tabs label="Tarif" items={PLAN_TABS} value={plan} onChange={setPlan} />}>
          <SearchField
            label="Nomi, direktori yoki sohasi"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="mb-2"
          />
          {rows.length === 0 ? (
            <EmptyState
              title="Kompaniya topilmadi"
              text="Boshqa so'z yozing yoki filtrni tozalang."
              action={
                <Button
                  variant="outline"
                  onClick={() => {
                    setSearch('');
                    setPlan('all');
                  }}
                >
                  Filtrni tozalash
                </Button>
              }
            />
          ) : (
            <>
              <Table columns={COLUMNS} rows={rows.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE)} />
              <Pagination page={current} pages={pages} onChange={setPage} />
            </>
          )}
        </Card>

        <Card title="Oxirgi harakatlar" className="self-start">
          {activity.length === 0 ? (
            <EmptyState title="Hali harakat yo'q" text="Kimdir ish boshlasa, shu yerda ko'rinadi." />
          ) : (
            <ul className="flex flex-col gap-4">
              {activity.map((item) => (
                <li key={item.id} className="flex gap-3 text-sm">
                  <Avatar name={item.actorName} />
                  <div className="min-w-0">
                    <p className="font-medium">{item.actorName}</p>
                    <p className="break-words text-[var(--muted)]">{item.detail}</p>
                    <p className="mt-0.5 text-xs text-[var(--faint)]">{formatDateTime(item.createdAt)}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}
