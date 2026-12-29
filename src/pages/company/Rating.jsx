// Kamronbek: Reyting va rahmat.
// Reyting ball tarixidan hisoblanadi. Rahmat aytilgan odamga "Ball qoidalari"dagi ball yoziladi.
import { useMemo, useState } from 'react';
import { Trophy } from 'lucide-react';
import { Avatar, Badge, Button, Card, EmptyState, Field, Pagination, SelectField, Tabs } from '../../components/ui.jsx';
import { ROLE_LABELS, useAuth } from '../../lib/auth.jsx';
import { formatDateTime } from '../../lib/data.js';
import { buildLeaderboard, formatPoints, rulePoints, sendThanks } from '../../lib/points.js';
import { useCollection } from '../../lib/store.js';

const PAGE_SIZE = 8;
const PERIODS = [
  { value: 'week', label: '7 kun', days: 7 },
  { value: 'month', label: '30 kun', days: 30 },
  { value: 'all', label: 'Hammasi' },
];
const time = (item) => Date.parse(item.createdAt) || 0;
const newest = (list) => [...list].sort((a, b) => time(b) - time(a));

function ThanksForm({ user, teammates, bonus }) {
  const [toUid, setToUid] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState(null);
  const target = teammates.find((item) => item.uid === toUid) ?? teammates[0];

  async function submit(event) {
    event.preventDefault();
    if (busy) return;
    if (!message.trim()) {
      setResult({ bad: true, text: 'Nima uchun rahmat aytayotganingizni yozing.' });
      return;
    }
    setBusy(true);
    setResult(null);
    try {
      await sendThanks(user, target.uid, message.trim(), user.companyId);
      setMessage('');
      setResult({ text: `${target.name}ga rahmat aytildi${bonus ? `, ${formatPoints(bonus)} ball yozildi` : ''}.` });
    } catch (reason) {
      setResult({ bad: true, text: reason?.message || "Rahmat yuborilmadi. Qayta urinib ko'ring." });
    } finally {
      setBusy(false);
    }
  }

  if (!target) return <p className="text-sm text-[var(--muted)]">Jamoada boshqa odam bo'lsa, unga shu yerda rahmat aytasiz.</p>;
  return (
    <form onSubmit={submit} className="flex flex-col gap-4" noValidate>
      <SelectField
        id="thanks-to"
        label="Kimga"
        value={target.uid}
        onChange={(event) => setToUid(event.target.value)}
        options={teammates.map((item) => ({ value: item.uid, label: item.name }))}
      />
      <Field
        id="thanks-message"
        label="Nima uchun"
        placeholder="Masalan: hisobotda yordam berdingiz"
        maxLength={160}
        value={message}
        onChange={(event) => setMessage(event.target.value)}
      />
      {result ? (
        <p
          role={result.bad ? 'alert' : 'status'}
          className={`rounded-xl px-3 py-2 text-sm ${result.bad ? 'bg-[var(--danger-soft)] text-[var(--danger)]' : 'bg-[var(--ok-soft)] text-[var(--ok)]'}`}
        >
          {result.text}
        </p>
      ) : null}
      <Button type="submit" disabled={busy}>
        {busy ? 'Yuborilmoqda…' : 'Rahmat aytish'}
      </Button>
    </form>
  );
}

export default function Rating() {
  const { user } = useAuth();
  const mine = (item) => item.companyId === user.companyId;
  const { items: users, loading, error } = useCollection('users', mine);
  const { items: history, error: historyError } = useCollection('pointHistory', mine);
  const { items: thanks } = useCollection('thanks', mine);
  const { items: rules } = useCollection('pointRules');
  const [period, setPeriod] = useState('all');
  const [page, setPage] = useState(1);

  const names = useMemo(() => new Map(users.map((item) => [item.uid, item.name])), [users]);
  const nameOf = (uid) => names.get(uid) ?? 'Jamoadan ketgan';
  const entries = useMemo(() => {
    const days = PERIODS.find((item) => item.value === period).days;
    const since = days ? Date.now() - days * 86400000 : 0;
    return newest(history.filter((item) => time(item) >= since));
  }, [history, period]);
  // Direktor ishni qabul qiladi, shuning uchun musobaqada qatnashmaydi.
  const board = useMemo(
    () => buildLeaderboard(users.filter((item) => item.role !== 'direktor' && !item.blocked), entries),
    [users, entries]
  );
  const lastThanks = useMemo(() => newest(thanks).slice(0, 6), [thanks]);

  if (loading) return <p>Yuklanmoqda…</p>;
  if (error || historyError) return <p role="alert">Reytingni yuklab bo'lmadi. Sahifani yangilang.</p>;

  const me = board.find((row) => row.uid === user.uid);
  const top = Math.max(1, ...board.map((row) => row.points));
  const pages = Math.max(1, Math.ceil(entries.length / PAGE_SIZE));
  const current = Math.min(page, pages);
  const bonus = rulePoints(rules, 'pr-thanks');

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-bold tracking-tight sm:text-[40px]">Reyting va rahmat</h1>
        <Tabs
          label="Davr"
          items={PERIODS}
          value={period}
          onChange={(value) => {
            setPeriod(value);
            setPage(1);
          }}
        />
      </div>

      <div className="grid items-start gap-5 lg:grid-cols-[1.3fr_1fr]">
        <Card title="Jamoa reytingi" action={me ? <Badge tone="accent">{`Siz ${me.place}-o'rindasiz`}</Badge> : null}>
          {board.length === 0 ? (
            <EmptyState title="Reyting hali bo'sh" text="Direktor panelida xodim qo'shilsa, u shu yerda chiqadi." />
          ) : (
            <ol>
              {board.map((row) => (
                <li
                  key={row.uid}
                  className={`flex items-center gap-3 border-t border-[var(--border)] py-3 first:border-t-0 ${row.uid === user.uid ? '-mx-3 rounded-xl bg-[var(--accent-soft)] px-3' : ''}`}
                >
                  <span className="flex w-10 shrink-0 items-center gap-1 text-sm font-bold tabular-nums">
                    {row.place}
                    {row.place === 1 && row.points > 0 ? <Trophy size={15} aria-label="Birinchi o'rin" className="text-[var(--warn)]" /> : null}
                  </span>
                  <Avatar name={row.name} />
                  <div className="min-w-0 flex-1">
                    <p className="break-words text-sm font-semibold">
                      {row.name}
                      {row.uid === user.uid ? ' (siz)' : ''}
                    </p>
                    <p className="text-xs text-[var(--muted)]">{ROLE_LABELS[row.role]}</p>
                    <span aria-hidden="true" className="mt-1.5 block h-1.5 overflow-hidden rounded-full bg-[var(--panel-soft)]">
                      <span className="block h-full rounded-full bg-[var(--accent)]" style={{ width: `${Math.max(0, (row.points / top) * 100)}%` }} />
                    </span>
                  </div>
                  <span className="shrink-0 text-sm font-bold tabular-nums">{row.points} ball</span>
                </li>
              ))}
            </ol>
          )}
        </Card>

        <div className="space-y-5">
          <Card title="Rahmat aytish">
            {bonus ? <p className="-mt-2 mb-4 text-sm text-[var(--muted)]">Rahmat aytilgan odamga {formatPoints(bonus)} ball yoziladi.</p> : null}
            <ThanksForm user={user} bonus={bonus} teammates={users.filter((item) => item.uid !== user.uid && !item.blocked)} />
          </Card>
          <Card title="So'nggi rahmatlar">
            {lastThanks.length === 0 ? (
              <p className="text-sm text-[var(--muted)]">Hali hech kim rahmat aytmagan.</p>
            ) : (
              <ul>
                {lastThanks.map((item) => (
                  <li key={item.id} className="border-t border-[var(--border)] py-3 first:border-t-0 first:pt-0 last:pb-0">
                    <p className="break-words text-sm">{item.message}</p>
                    <p className="mt-1 break-words text-xs text-[var(--muted)]">
                      {nameOf(item.fromUid)} → {nameOf(item.toUid)}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      </div>

      <Card title="Ball tarixi">
        {entries.length === 0 ? (
          <p className="text-sm text-[var(--muted)]">Bu davrda ball yozilmagan. Vazifa tasdiqlansa yoki rahmat aytilsa, shu yerda chiqadi.</p>
        ) : (
          <ul>
            {entries.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE).map((entry) => (
              <li key={entry.id} className="flex items-center justify-between gap-3 border-t border-[var(--border)] py-3 first:border-t-0 first:pt-0">
                <div className="min-w-0">
                  <p className="break-words text-sm font-medium">{entry.reason}</p>
                  <p className="mt-0.5 text-xs text-[var(--muted)]">
                    {nameOf(entry.uid)} · {formatDateTime(entry.createdAt)}
                  </p>
                </div>
                <Badge tone={entry.points < 0 ? 'danger' : 'ok'}>{`${formatPoints(entry.points)} ball`}</Badge>
              </li>
            ))}
          </ul>
        )}
        <Pagination page={current} pages={pages} onChange={setPage} />
      </Card>
    </div>
  );
}
