import { useEffect, useState, memo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Brand, Button, Card } from '../../components/ui.jsx';
import { useAuth } from '../../lib/auth.jsx';
import { subscribeTasks, STATUS_LABELS } from '../../lib/tasks.js';
import { dateKey, duration, goal, phase, shift, totals } from './time.js';
import { record, useTime } from './useTime.js';

const days = ['Ya', 'Du', 'Se', 'Ch', 'Pa', 'Ju', 'Sh'];
const actions = {
  idle: ['start', '▶ Ishni boshlash'],
  running: ['pause', 'Ⅱ Tanaffus'],
  paused: ['resume', '▶ Davom etish'],
};
const Waves = memo(function Waves() {
  return ['left-0', 'right-0 -scale-x-100'].map((side) => (
    <svg
      key={side}
      aria-hidden="true"
      className={
        'pointer-events-none absolute inset-y-0 hidden h-full w-[36%] text-[var(--accent)] md:block ' +
        side
      }
      viewBox="0 0 580 300"
      preserveAspectRatio="none"
    >
      {Array.from({ length: 38 }, (_, i) => {
        const u = i / 37;
        return (
          <path
            key={i}
            d={`M-20 ${34 + u * 218} C116 ${-40 + u * 423} 180 ${405 - u * 440} 323 ${192 + u * 35} Q410 250 530 150`}
            fill="none"
            stroke="currentColor"
            opacity={0.22 + u * 0.45}
          />
        );
      })}
    </svg>
  ));
});

export default function MyDay() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { rows, error, now } = useTime(user.uid);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [focus, setFocus] = useState(false);
  const [picked, setPicked] = useState('');
  const [tasks, setTasks] = useState([]);
  useEffect(() => subscribeTasks(user.companyId, setTasks, () => setTasks(null)), [user.companyId]);
  useEffect(() => {
    function escape(e) {
      if (e.key === 'Escape') setFocus(false);
    }
    window.addEventListener('keydown', escape);
    return () => window.removeEventListener('keydown', escape);
  }, []);
  async function run(action) {
    if (action === 'stop' && !window.confirm('Ishni yakunlaysizmi?')) return;
    setBusy(true);
    setMessage('');
    try {
      await record(user.uid, action);
    } catch {
      setMessage('Vaqt saqlanmadi. Qayta urinib ko‘ring.');
    } finally {
      setBusy(false);
    }
  }
  if (error || !rows?.[0]) return <p className="p-8">{error || 'Yuklanmoqda…'}</p>;
  const { sessions } = rows[0];
  const today = dateKey(new Date(now));
  const week = Array.from({ length: 7 }, (_, i) => {
    const key = shift(today, i - 6);
    return { key, ...totals(sessions, key, now) };
  });
  const selected = week.find((d) => d.key === picked) || week[6];
  const worked = week[6].work;
  const max = Math.max(goal, ...week.map((d) => d.work));
  const mode = phase(sessions);
  const [action, label] = actions[mode];
  const mine = tasks?.filter(
    (t) => t.assigneeUid === user.uid && !['done', 'cancelled'].includes(t.status),
  );
  const recent = sessions
    .filter((s) => s.end)
    .slice(-4)
    .reverse();
  return (
    <main className="mx-auto max-w-[1280px] space-y-6 px-4 py-6 sm:px-8">
      {!focus && (
        <>
          <header className="flex items-center justify-between gap-4 border-b border-[var(--border)] pb-5">
            <Link to="/">
              <Brand />
            </Link>
            <span className="ml-auto truncate text-sm">{user.name}</span>
            <Button
              variant="outline"
              onClick={async () => {
                await logout();
                navigate('/kirish', { replace: true });
              }}
            >
              Chiqish
            </Button>
          </header>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h1 className="text-3xl font-bold tracking-tight sm:text-[40px]">Mening kunim</h1>
            <time className="text-[var(--text-secondary)]">{today}</time>
          </div>
        </>
      )}
      <section
        className={`isolate flex flex-col items-center justify-center overflow-hidden border border-[var(--border)] bg-[var(--bg-secondary)] px-4 py-16 ${focus ? 'fixed inset-0 z-50 !m-0' : 'relative rounded-2xl'}`}
      >
        <Waves />
        <Button className="absolute right-3 top-3" variant="ghost" onClick={() => setFocus(!focus)}>
          {focus ? 'Yopish' : 'Diqqat rejimi'}
        </Button>
        <p className="relative text-sm">
          {mode === 'paused'
            ? 'Tanaffusda'
            : mode === 'running'
              ? 'Ish davom etmoqda'
              : 'Bugungi ish vaqti'}
        </p>
        <strong className="relative my-2 text-[clamp(2.5rem,13vw,6.75rem)] font-bold leading-tight tracking-tighter tabular-nums">
          {duration(worked)
            .split(':')
            .map((n, i) => (
              <span key={i}>
                {i > 0 && <span className="text-[var(--accent)]">:</span>}
                {n}
              </span>
            ))}
        </strong>
        <p className="relative text-sm text-[var(--text-secondary)]">
          Kunlik maqsad · 8 soat · {Math.floor((worked / goal) * 100)}%
        </p>
        <div className="relative mt-6 flex flex-wrap justify-center gap-3">
          <Button disabled={busy} onClick={() => run(action)}>
            {label}
          </Button>
          {mode !== 'idle' && (
            <Button variant="outline" disabled={busy} onClick={() => run('stop')}>
              Yakunlash
            </Button>
          )}
        </div>
        {message && (
          <p role="alert" className="mt-3 text-[var(--danger)]">
            {message}
          </p>
        )}
      </section>
      {!focus && (
        <div className="grid gap-5 md:grid-cols-2">
          <Card className="p-6">
            <h2 className="text-lg font-semibold">Haftalik faollik</h2>
            <p className="my-3 text-2xl font-bold">
              {duration(week.reduce((sum, d) => sum + d.work, 0))}
            </p>
            <div className="flex justify-around">
              {week.map((d) => (
                <button
                  key={d.key}
                  aria-label={d.key}
                  aria-pressed={d.key === selected.key}
                  className="w-[9%] text-sm"
                  onClick={() => setPicked(d.key)}
                >
                  <span
                    className={`mb-2 flex h-24 items-end overflow-hidden rounded-lg bg-[var(--panel-soft)] ${d.key === selected.key ? 'ring-1 ring-[var(--accent)]' : ''}`}
                  >
                    <span
                      className="block min-h-1 w-full rounded bg-[var(--accent)]"
                      style={{ height: (d.work / max) * 100 + '%' }}
                    />
                  </span>
                  {days[new Date(d.key + 'T12:00').getDay()]}
                </button>
              ))}
            </div>
            <p className="mt-4 flex justify-between text-sm text-[var(--text-secondary)]">
              {selected.key}
              <b>{duration(selected.work)}</b>
            </p>
          </Card>
          <Card className="p-6">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-semibold">Vazifalarim</h2>
              <Link to="/vazifalar" className="text-sm underline">
                Doskaga o‘tish
              </Link>
            </div>
            {mine?.length ? (
              mine.slice(0, 5).map((t) => (
                <p
                  key={t.id}
                  className="flex justify-between gap-4 border-t border-[var(--border)] py-3"
                >
                  <span className="break-words">{t.title}</span>
                  <small>{STATUS_LABELS[t.status]}</small>
                </p>
              ))
            ) : (
              <p>{mine ? 'Faol vazifa yo‘q.' : 'Vazifalar yuklanmadi.'}</p>
            )}
          </Card>
          <Card className="p-6 md:col-span-2">
            <h2 className="mb-4 text-lg font-semibold">Oxirgi sessiyalar</h2>
            {recent.length ? (
              recent.map((s) => (
                <p
                  className="flex flex-wrap justify-between gap-2 border-t border-[var(--border)] py-3"
                  key={s.start}
                >
                  {new Date(s.start).toLocaleString('uz-UZ')}
                  <b>{duration(s.end - s.start - s.breaks.reduce((sum, [a, b]) => sum + b - a, 0))}</b>
                </p>
              ))
            ) : (
              <p>Yakunlangan sessiyalar shu yerda ko‘rinadi.</p>
            )}
          </Card>
        </div>
      )}
    </main>
  );
}
