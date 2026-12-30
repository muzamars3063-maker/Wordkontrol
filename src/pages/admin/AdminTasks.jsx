// Azizbek: Barcha vazifalar. Hamma kompaniyalar bo'yicha, faqat ko'rish.
import { useMemo, useState } from 'react';
import { Badge, Card, EmptyState, Pagination, SearchField, Select, Table } from '../../components/ui.jsx';
import { STATUS_LABELS, STATUS_TONES, isOverdue } from '../../lib/points.js';
import { useCollection } from '../../lib/store.js';
import { formatDueDate, normalizeTask } from '../../lib/tasks.js';

const PAGE_SIZE = 10;
const STATUSES = [{ value: 'all', label: 'Hamma holatlar' }, ...Object.entries(STATUS_LABELS).map(([value, label]) => ({ value, label })), { value: 'late', label: 'Kechikkan' }];
const muted = (value) => <span className="text-[var(--muted)]">{value}</span>;
const COLUMNS = [
  { key: 'title', label: 'Vazifa', render: (row) => <span className="font-medium">{row.title}</span> },
  { key: 'company', label: 'Kompaniya', render: (row) => muted(row.company) },
  { key: 'person', label: 'Kimga', render: (row) => muted(row.person) },
  { key: 'status', label: 'Holat', render: (row) => <Badge tone={STATUS_TONES[row.status]}>{STATUS_LABELS[row.status]}</Badge> },
  { key: 'points', label: 'Ball' },
  { key: 'dueDate', label: 'Muddat', render: (row) => <span className={row.late ? 'text-[var(--danger)]' : 'text-[var(--muted)]'}>{formatDueDate(row.dueDate)}</span> },
];

export default function AdminTasks() {
  const { items: tasks, loading, error } = useCollection('tasks');
  const { items: companies } = useCollection('companies');
  const { items: users } = useCollection('users');
  const [filter, setFilter] = useState({ search: '', status: 'all', company: 'all' });
  const [page, setPage] = useState(1);
  const change = (key) => (event) => {
    const { value } = event.target;
    setFilter((prev) => ({ ...prev, [key]: value }));
    setPage(1);
  };

  const all = useMemo(() => {
    const companyNames = new Map(companies.map((item) => [item.id, item.name]));
    const names = new Map(users.map((item) => [item.uid, item.name]));
    return tasks
      .map((task) => ({ ...normalizeTask(task), late: isOverdue(task), company: companyNames.get(task.companyId) ?? '—', person: names.get(task.assigneeUid) ?? '—' }))
      .sort((a, b) => (Date.parse(b.createdAt) || 0) - (Date.parse(a.createdAt) || 0));
  }, [tasks, companies, users]);
  const query = filter.search.trim().toLowerCase();
  const list = all.filter(
    (task) =>
      (filter.status === 'all' || (filter.status === 'late' ? task.late : task.status === filter.status)) &&
      (filter.company === 'all' || task.companyId === filter.company) &&
      `${task.title} ${task.person} ${task.company}`.toLowerCase().includes(query)
  );
  const pages = Math.max(1, Math.ceil(list.length / PAGE_SIZE));
  const current = Math.min(page, pages);

  if (loading) return <p>Yuklanmoqda…</p>;
  if (error) return <p role="alert">Vazifalarni yuklab bo'lmadi. Sahifani yangilang.</p>;
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold tracking-tight sm:text-[40px]">Barcha vazifalar</h1>
      <Card title={`${list.length} ta vazifa`}>
        <div className="mb-4 grid gap-3 md:grid-cols-3">
          <SearchField label="Vazifa, odam yoki kompaniya" value={filter.search} onChange={change('search')} />
          <Select aria-label="Holat" options={STATUSES} value={filter.status} onChange={change('status')} />
          <Select
            aria-label="Kompaniya"
            options={[{ value: 'all', label: 'Hamma kompaniyalar' }, ...companies.map((item) => ({ value: item.id, label: item.name }))]}
            value={filter.company}
            onChange={change('company')}
          />
        </div>
        {list.length ? (
          <Table columns={COLUMNS} rows={list.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE)} />
        ) : (
          <EmptyState title={all.length ? 'Mos vazifa topilmadi' : "Hali vazifa yo'q"} text={all.length ? "Qidiruv yoki filtrni o'zgartiring." : 'Direktorlar vazifa bersa, shu yerda chiqadi.'} />
        )}
        <Pagination page={current} pages={pages} onChange={setPage} />
      </Card>
    </div>
  );
}
