import { useState } from 'react';
import { Button, Card } from '../../components/ui.jsx';
import { dateKey, duration, goal, phase, totals } from './time.js';
import { useTime } from './useTime.js';

const labels = {
  all: 'Barcha holatlar',
  running: 'Ishlayapti',
  paused: 'Tanaffusda',
  idle: 'Yakunlagan',
  absent: 'Boshlamagan',
};
const headers = ['Xodim', 'Boshlanish', 'Tanaffus', 'Ish vaqti', 'Holat'];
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
export default function AdminTime() {
  const { rows, error, now } = useTime();
  const [chosen, setDate] = useState('');
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const today = dateKey(new Date(now));
  const date = chosen || today;
  if (error || !rows) return <p>{error || 'Yuklanmoqda…'}</p>;
  const people = rows.map(({ uid, name, sessions }) => {
    const { start, work, rest } = totals(sessions, date, now);
    const mode = start === null ? 'absent' : date === today ? phase(sessions) : 'idle';
    return {
      uid,
      mode,
      work,
      cells: [
        name || '—',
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
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="mr-auto text-3xl font-bold">Ish vaqtlari</h1>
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
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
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
      <Card className="p-4 sm:p-6">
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
        <div className="hidden grid-cols-[2fr_1fr_1fr_1fr_1fr] gap-3 rounded-lg bg-[var(--panel-soft)] p-3 text-sm lg:grid">
          {headers.map((h) => (
            <b key={h}>{h}</b>
          ))}
        </div>
        {visible.map((r) => (
          <div
            key={r.uid}
            className="grid grid-cols-2 items-center gap-3 border-b border-[var(--border)] py-4 text-sm lg:grid-cols-[2fr_1fr_1fr_1fr_1fr] lg:px-3"
          >
            {r.cells.map((value, i) => (
              <div className="min-w-0 break-words" key={headers[i]}>
                <small className="block text-[var(--text-secondary)] lg:hidden">{headers[i]}</small>
                <span className={i === 4 && r.mode === 'running' ? 'text-[var(--ok)]' : ''}>
                  {value}
                </span>
                {i === 3 && (
                  <progress
                    aria-label="Kunlik maqsad"
                    className="block h-2 w-full accent-[var(--accent)]"
                    value={r.work}
                    max={goal}
                  />
                )}
              </div>
            ))}
          </div>
        ))}
        {!visible.length && <p>Xodim topilmadi.</p>}
      </Card>
    </div>
  );
}
