import { useState } from 'react';
import { Button, Card, Pagination } from '../../components/ui.jsx';
import { useAuth } from '../../lib/auth.jsx';
import { useCollection } from '../../lib/store.js';
import { dateKey, duration, goal, hasReadyVideo, phase, totals } from './time.js';
import StartVideos from './StartVideos.jsx';
import { useTime } from './useTime.js';

const labels = {
  all: 'Barcha holatlar',
  running: 'Ishlayapti',
  paused: 'Tanaffusda',
  expired: 'Yakunlash unutilgan',
  idle: 'Yakunlagan',
  absent: 'Boshlamagan',
};
const PAGE_SIZE = 10;
const headers = ['Xodim', 'Kompaniya', 'Boshlanish', 'Tanaffus', 'Ish vaqti', 'Holat'];
const control = 'rounded-[10px] border border-[var(--border)] bg-[var(--panel)] px-3 py-2 text-sm';
function quote(value) {
  return (
    '"' +
    String(value)
      .replace(/^\s*[=+@-]/, "'$&")
      .replaceAll('"', '""') +
    '"'
  );
}
function download(rows, date) {
  const csv = [headers, ...rows.map((r) => r.cells)]
    .map((line) => line.map(quote).join(','))
    .join('\r\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8' }));
  a.download = 'ish-vaqti-' + date + '.csv';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
// Admin hamma kompaniyani, direktor va rahbar faqat o'zinikini ko'radi.
export default function AdminTime() {
  const { user } = useAuth();
  const isAdmin = user.role === 'admin';
  const { sessionsOf, loading, error, now } = useTime();
  const { items: users } = useCollection('users');
  const { items: companies } = useCollection('companies');
  const [companyId, setCompanyId] = useState(isAdmin ? 'all' : user.companyId);
  const [page, setPage] = useState(1);
  const [watching, setWatching] = useState(null);
  const [chosen, setDate] = useState('');
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const today = dateKey(new Date(now));
  const date = chosen || today;
  if (error || loading) return <p>{error || 'Yuklanmoqda…'}</p>;
  const companyNames = new Map(companies.map((item) => [item.id, item.name]));
  const staff = users.filter(
    (item) => ['rahbar', 'xodim', 'mehmon'].includes(item.role) && (companyId === 'all' || item.companyId === companyId),
  );
  const people = staff.map(({ uid, name, companyId: company }) => {
    const sessions = sessionsOf(uid);
    const { start, work, rest } = totals(sessions, date, now);
    const mode = start === null ? 'absent' : date === today ? phase(sessions, now) : 'idle';
    return {
      uid,
      name,
      mode,
      work,
      videos: sessions.filter((item) => hasReadyVideo(item, now) && dateKey(new Date(item.start)) === date),
      cells: [
        name || '—',
        companyNames.get(company) ?? '—',
        start === null ? '—' : new Date(start).toTimeString().slice(0, 5),
        duration(rest),
        duration(work),
        labels[mode],
      ],
    };
  });
  const visible = people.filter(
    (r) =>
      (filter === 'all' || filter === r.mode) &&
      r.cells[0].toLowerCase().includes(search.toLowerCase().trim()),
  );
  const pages = Math.max(1, Math.ceil(visible.length / PAGE_SIZE));
  const current = Math.min(page, pages);
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="mr-auto text-3xl font-bold tracking-tight sm:text-[40px]">Ish vaqtlari</h1>
        {isAdmin && (
          <select className={control} value={companyId} onChange={(e) => setCompanyId(e.target.value)} aria-label="Kompaniya">
            <option value="all">Hamma kompaniyalar</option>
            {companies.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>
        )}
        <input
          type="date"
          aria-label="Sana"
          className={control}
          value={date}
          max={today}
          onChange={(e) => {
            if (e.target.validity.valid) setDate(e.target.value);
          }}
        />
        <Button disabled={!visible.length} onClick={() => download(visible, date)}>
          CSV eksport
        </Button>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {Object.entries(labels).map(([key, text]) => (
          <button
            key={key}
            className={`rounded-2xl border bg-[var(--panel)] p-4 text-left text-sm ${key === filter ? 'border-[var(--accent)]' : 'border-[var(--border)]'}`}
            aria-pressed={key === filter}
            onClick={() => setFilter(key)}
          >
            {key === 'all' ? 'Jami xodimlar' : text}
            <b className="mt-2 block text-2xl">
              {key === 'all' ? people.length : people.filter((r) => r.mode === key).length}
            </b>
          </button>
        ))}
      </div>
      <Card>
        <div className="mb-4 flex flex-wrap items-center gap-3">
          <h2 className="mr-auto text-lg font-semibold">Xodimlar · {visible.length}</h2>
          <input
            type="search"
            className={control}
            value={search}
            placeholder="Xodimni qidirish…"
            aria-label="Xodimni qidirish"
            onChange={(e) => setSearch(e.target.value)}
          />
          <select
            className={control}
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            aria-label="Holat"
          >
            {Object.entries(labels).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        </div>
        <div className="hidden grid-cols-[2fr_2fr_1fr_1fr_1fr_1fr] gap-3 rounded-lg bg-[var(--panel-soft)] p-3 text-sm lg:grid">
          {headers.map((h) => (
            <b key={h}>{h}</b>
          ))}
        </div>
        {visible.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE).map((r) => (
          <div
            key={r.uid}
            className="grid grid-cols-2 items-center gap-3 border-b border-[var(--border)] py-4 text-sm lg:grid-cols-[2fr_2fr_1fr_1fr_1fr_1fr] lg:px-3"
          >
            {r.cells.map((value, i) => (
              <div className="min-w-0 break-words" key={headers[i]}>
                <small className="block text-[var(--muted)] lg:hidden">{headers[i]}</small>
                <span className={i !== 5 ? '' : r.mode === 'running' ? 'text-[var(--ok)]' : r.mode === 'expired' ? 'text-[var(--danger)]' : ''}>
                  {value}
                </span>
                {i === 0 && (r.mode === 'running' || r.mode === 'paused') && (
                  <small className="mt-1 block text-[var(--muted)]">Hozirgi video ish tugagach chiqadi</small>
                )}
                {i === 0 && r.videos.length > 0 && (
                  <button type="button" className="mt-1 block text-sm underline underline-offset-4 hover:text-[var(--muted)]" onClick={() => setWatching(r)}>
                    Videoni ko'rish{r.videos.length > 1 ? ` (${r.videos.length})` : ''}
                  </button>
                )}
                {i === 4 && (
                  <span aria-hidden="true" className="mt-1.5 block h-1.5 overflow-hidden rounded-full bg-[var(--panel-soft)]">
                    <span className="block h-full rounded-full bg-[var(--accent)]" style={{ width: Math.min(100, (r.work / goal) * 100) + '%' }} />
                  </span>
                )}
              </div>
            ))}
          </div>
        ))}
        {!visible.length && <p>Xodim topilmadi.</p>}
        <Pagination page={current} pages={pages} onChange={setPage} />
      </Card>
      {watching && <StartVideos name={watching.name} sessions={watching.videos} onClose={() => setWatching(null)} />}
    </div>
  );
}
