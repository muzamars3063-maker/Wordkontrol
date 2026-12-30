// Ismatilla: direktor panelining ko'rsatkichlari, grafik va "Kim band, kim bo'sh".
import { useState } from 'react';
import { useCollection } from '../lib/store.js';
import { doneBars, teamStats } from '../lib/teamStats.js';
import { Avatar, Badge, Card, Tabs } from './ui.jsx';

const RANGES = [
  { value: 'days', label: '7 kun' },
  { value: 'weeks', label: '4 hafta' },
];
const MODES = { running: 'ishda', paused: 'tanaffusda', idle: 'ishni tugatgan', expired: 'yakunlamagan' };

export function useTeamStats(companyId, users, tasks) {
  const { items: sessions } = useCollection('workSessions', (item) => item.companyId === companyId);
  const { items: companies } = useCollection('companies', (item) => item.id === companyId);
  return { ...teamStats({ users, tasks, sessions, workStart: companies[0]?.workStart }), company: companies[0] };
}

function Chart({ tasks }) {
  const [range, setRange] = useState('days');
  const bars = doneBars(tasks, range);
  const top = Math.max(1, ...bars.map((bar) => bar.value));
  return (
    <Card title="Qabul qilingan vazifalar" action={<Tabs label="Davr" items={RANGES} value={range} onChange={setRange} />}>
      <ul className="flex h-52 items-stretch gap-2">
        {bars.map((bar) => (
          <li key={bar.key} title={`${bar.title}: ${bar.value} ta`} className="group flex min-w-0 flex-1 flex-col items-center gap-2">
            <div className="flex w-full flex-1 flex-col items-center justify-end border-b border-[var(--border)]">
              <span className="mb-1 text-xs tabular-nums text-[var(--muted)]">{bar.value}</span>
              <span
                aria-hidden="true"
                className="w-full max-w-6 rounded-t bg-[var(--accent)] transition group-hover:brightness-125"
                style={{ height: `${(bar.value / top) * 80}%` }}
              />
            </div>
            <span className={`text-center text-xs ${bar.current ? 'font-semibold' : 'text-[var(--muted)]'}`}>{bar.label}</span>
          </li>
        ))}
      </ul>
    </Card>
  );
}

export default function PanelStats({ user, users, tasks }) {
  const stats = useTeamStats(user.companyId, users, tasks);
  const cards = [
    ['Qabul qilindi', stats.accepted, `Jami ${stats.total} ta vazifadan`],
    ['Kechikdi', stats.overdue, "Muddati o'tgan vazifa", stats.overdue > 0],
    ['Band', stats.busy, 'Vazifa ustida ishlayapti'],
    ["Bo'sh", stats.free, 'Yangi vazifa olishi mumkin'],
  ];
  return (
    <>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {cards.map(([label, value, note, bad]) => (
          <Card key={label}>
            <p className="text-sm text-[var(--muted)]">{label}</p>
            <p className={`mt-2 text-4xl font-bold tracking-tight ${bad ? 'text-[var(--danger)]' : ''}`}>{value}</p>
            <p className="mt-1 text-xs text-[var(--muted)]">{note}</p>
          </Card>
        ))}
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <Chart tasks={tasks} />
        <Card title="Kim band, kim bo'sh">
          <ul className="-mr-2 max-h-52 overflow-y-auto pr-2">
            {stats.people.map((person) => (
              <li key={person.uid} className="flex items-center gap-3 border-t border-[var(--border)] py-3 first:border-t-0 first:pt-0">
                <Avatar name={person.name} />
                <div className="min-w-0 flex-1">
                  <p className="break-words text-sm font-semibold">{person.name}</p>
                  <p className="text-xs text-[var(--muted)]">
                    {person.came ? `${person.came} da keldi, ${MODES[person.mode]}` : 'Bugun ish boshlamagan'}
                  </p>
                </div>
                {person.late ? <Badge tone="danger">Kech keldi</Badge> : null}
                <Badge tone={person.busy ? 'accent' : 'ok'}>{person.busy ? 'Band' : "Bo'sh"}</Badge>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </>
  );
}
