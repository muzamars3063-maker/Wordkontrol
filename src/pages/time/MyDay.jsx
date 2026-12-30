import { useEffect, useState, memo } from 'react';
import { Link } from 'react-router-dom';
import { Button, Card, Modal } from '../../components/ui.jsx';
import News from '../../components/company/News.jsx';
import { useAuth } from '../../lib/auth.jsx';
import TaskSheet, { workStatus } from '../../components/tasks/TaskSheet.jsx';
import { subscribeTasks } from '../../lib/tasks.js';
import { dateKey, duration, goal, phase, shift, totals } from './time.js';
import StartCamera from './StartCamera.jsx';
import { record, useTime } from './useTime.js';

const days = ['Ya', 'Du', 'Se', 'Ch', 'Pa', 'Ju', 'Sh'];
const actions = {
  idle: ['start', '▶ Ishni boshlash'],
  running: ['pause', 'Ⅱ Tanaffus'],
  paused: ['resume', '▶ Davom etish'],
  expired: ['stop', 'Seansni yakunlash'],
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
  const { user } = useAuth();
  const { sessionsOf, loading, error, now } = useTime();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [camera, setCamera] = useState(false);
  const [ending, setEnding] = useState(false);
  const [openedId, setOpenedId] = useState('');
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
    if (action === 'start') {
      setMessage('');
      setCamera(true);
      return;
    }
    if (action === 'stop' && !ending) {
      setEnding(true);
      return;
    }
    setEnding(false);
    setBusy(true);
    setMessage('');
    try {
      await record(user, action);
    } catch {
      setMessage('Vaqt saqlanmadi. Qayta urinib ko‘ring.');
    } finally {
      setBusy(false);
    }
  }
  if (error || loading) return <p className="p-8">{error || 'Yuklanmoqda…'}</p>;
  const sessions = sessionsOf(user.uid);
  const today = dateKey(new Date(now));
  const week = Array.from({ length: 7 }, (_, i) => {
    const key = shift(today, i - 6);
    return { key, ...totals(sessions, key, now) };
  });
  const selected = week.find((d) => d.key === picked) || week[6];
  const worked = week[6].work;
  const max = Math.max(goal, ...week.map((d) => d.work));
  const mode = phase(sessions, now);
  const [action, label] = actions[mode];
  const mine = tasks?.filter(
    (t) => t.assigneeUid === user.uid && !['done', 'cancelled'].includes(t.status),
  );
  const recent = sessions
    .filter((s) => s.end)
    .slice(-4)
    .reverse();
  return (
    <div className="space-y-6">
      {!focus && (
        <>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h1 className="text-3xl font-bold tracking-tight sm:text-[40px]">Mening kunim</h1>
            <time className="text-[var(--muted)]">{today}</time>
          </div>
          <News companyId={user.companyId} />
        </>
      )}
      <section
        className={`isolate flex flex-col items-center justify-center overflow-hidden border border-[var(--border)] bg-[var(--bg-2)] px-4 py-16 ${focus ? 'fixed inset-0 z-50 !m-0' : 'relative rounded-2xl'}`}
      >
        <Waves />
        <Button className="absolute right-3 top-3" variant="ghost" onClick={() => setFocus(!focus)}>
          {focus ? 'Yopish' : 'Diqqat rejimi'}
        </Button>
        <p className="relative text-sm">
          {mode === 'expired'
            ? 'Oldingi ish yakunlanmagan'
            : mode === 'paused'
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
        <p className="relative text-sm text-[var(--muted)]">
          Kunlik maqsad · 8 soat · {Math.floor((worked / goal) * 100)}%
        </p>
        <div className="relative mt-6 flex flex-wrap justify-center gap-3">
          <Button disabled={busy} onClick={() => run(action)}>
            {label}
          </Button>
          {(mode === 'running' || mode === 'paused') && (
            <Button variant="outline" disabled={busy} onClick={() => run('stop')}>
              Yakunlash
            </Button>
          )}
        </div>
        {mode === 'expired' && (
          <p role="status" className="relative mt-4 max-w-md text-center text-sm text-[var(--danger)]">
            Yakunlash unutilgan. Bu seansga ko'pi bilan 12 soat yoziladi. Uni yakunlab, yangi ishni boshlang.
          </p>
        )}
        {message && (
          <p role="alert" className="mt-3 text-[var(--danger)]">
            {message}
          </p>
        )}
      </section>
      <TaskSheet task={tasks?.find((t) => t.id === openedId)} user={user} onClose={() => setOpenedId('')} />
      <Modal open={ending} title="Ishni yakunlaysizmi?" onClose={() => setEnding(false)}>
        <p className="text-sm">Sekundomer va kamera to'xtaydi, shu vaqtingiz saqlanadi.</p>
        <div className="mt-5 flex justify-end gap-2">
          <Button variant="outline" onClick={() => setEnding(false)}>
            Yo'q
          </Button>
          <Button onClick={() => run('stop')}>Ha, yakunlash</Button>
        </div>
      </Modal>
      {camera && (
        <StartCamera
          onClose={() => setCamera(false)}
          onReady={async (video) => {
            await record(user, 'start', video);
            setCamera(false);
          }}
        />
      )}
      {!focus && (
        <div className="grid gap-5 md:grid-cols-2">
          <Card>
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
            <p className="mt-4 flex justify-between text-sm text-[var(--muted)]">
              {selected.key}
              <b>{duration(selected.work)}</b>
            </p>
          </Card>
          <Card>
            <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-semibold">Vazifalarim</h2>
              {user.role === 'xodim' && (
                <Link to="/ish/doska" className="text-sm underline">
                  Doskaga o‘tish
                </Link>
              )}
            </div>
            {mine?.length ? (
              mine.slice(0, 5).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setOpenedId(t.id)}
                  className="flex w-full justify-between gap-4 border-t border-[var(--border)] py-3 text-left transition hover:bg-[var(--panel-soft)]"
                >
                  <span className="min-w-0 break-words">{t.title}</span>
                  <small className={`shrink-0 ${t.status === 'check' ? 'text-[var(--ok)]' : t.status === 'back' ? 'text-[var(--danger)]' : ''}`}>{workStatus(t)}</small>
                </button>
              ))
            ) : (
              <p>{mine ? 'Faol vazifa yo‘q.' : 'Vazifalar yuklanmadi.'}</p>
            )}
          </Card>
          <Card className="md:col-span-2">
            <h2 className="mb-4 text-lg font-semibold">Oxirgi sessiyalar</h2>
            {recent.length ? (
              recent.map((s) => (
                <p
                  className="flex flex-wrap justify-between gap-2 border-t border-[var(--border)] py-3"
                  key={s.id}
                >
                  {new Date(s.start).toLocaleString('uz-UZ')}
                  <b>{duration(s.end - s.start - s.breaks.reduce((sum, b) => sum + b.to - b.from, 0))}</b>
                </p>
              ))
            ) : (
              <p>Yakunlangan sessiyalar shu yerda ko‘rinadi.</p>
            )}
          </Card>
        </div>
      )}
    </div>
  );
}
