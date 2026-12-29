// Kamronbek: Ball qoidalari.
// Yangi qiymat keyingi vazifa va rahmatlarga ishlaydi, yozilgan ballar o'zgarmaydi.
import { useMemo, useState } from 'react';
import { Button, Card, Field } from '../../components/ui.jsx';
import { useAuth } from '../../lib/auth.jsx';
import { DEFAULT_RULES, LEVEL_IDS, formatPoints, mergeRules } from '../../lib/points.js';
import { logJournal, setDocItem, useCollection } from '../../lib/store.js';

const LIMIT = 100;
// Kechikish jarima, qolganlari mukofot: ishorasi adashib almashmasin.
const rangeOf = (id) => (id === 'pr-late' ? [-LIMIT, 0] : [0, LIMIT]);
const GROUPS = [
  { title: 'Vazifa uchun ball', text: 'Vazifa ochilganda uning darajasiga qarab qo‘yiladi.', ids: LEVEL_IDS },
  { title: 'Qo‘shimcha ball', text: 'Vazifa tasdiqlanganda yoki rahmat aytilganda qo‘shiladi.', ids: ['pr-ontime', 'pr-late', 'pr-thanks'] },
];

export default function AdminPointRules() {
  const { user } = useAuth();
  const { items, loading, error: loadError } = useCollection('pointRules');
  const rules = useMemo(() => mergeRules(items), [items]);
  const [draft, setDraft] = useState({});
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState(null);

  const textOf = (rule) => draft[rule.id] ?? String(rule.points);
  function problemOf(rule) {
    const [min, max] = rangeOf(rule.id);
    const text = textOf(rule).trim();
    const value = Number(text);
    return text === '' || !Number.isInteger(value) || value < min || value > max ? `${min} dan ${max} gacha butun son yozing.` : '';
  }
  const valueOf = (id) => {
    const rule = rules.find((item) => item.id === id);
    return problemOf(rule) ? rule.points : Number(textOf(rule));
  };
  const changed = rules.filter((rule) => problemOf(rule) || Number(textOf(rule)) !== rule.points);
  const blocked = changed.some(problemOf);

  async function save(event) {
    event.preventDefault();
    if (busy || blocked || !changed.length) return;
    setBusy(true);
    setMessage(null);
    try {
      await Promise.all(changed.map((rule) => setDocItem('pointRules', rule.id, { points: Number(textOf(rule)) })));
      const summary = changed.map((rule) => `${rule.label}: ${rule.points} → ${Number(textOf(rule))}`).join(', ');
      await logJournal(user, 'rules_changed', `Ball qoidalari o'zgardi. ${summary}`);
      setDraft({});
      setMessage({ text: 'Saqlandi. Yangi qiymatlar keyingi ballarga ishlaydi.' });
    } catch {
      setMessage({ bad: true, text: "Saqlanmadi. Internetni tekshirib, qayta urinib ko'ring." });
    } finally {
      setBusy(false);
    }
  }

  function reset() {
    setMessage(null);
    setDraft(Object.fromEntries(DEFAULT_RULES.map((rule) => [rule.id, String(rule.points)])));
  }

  if (loading) return <p>Yuklanmoqda…</p>;
  if (loadError) return <p role="alert">Qoidalarni yuklab bo'lmadi. Sahifani yangilang.</p>;

  const mid = valueOf('pr-mid');
  const examples = [
    ["O'rta vazifa, vaqtida topshirildi", mid + valueOf('pr-ontime')],
    ["O'rta vazifa, kechikib topshirildi", mid + valueOf('pr-late')],
  ];

  return (
    <form onSubmit={save} noValidate className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight sm:text-[40px]">Ball qoidalari</h1>
        <p className="mt-2 text-sm text-[var(--muted)]">O'zgarish faqat yangi ballarga ishlaydi. Oldin yozilgan ballar o'zgarmaydi.</p>
      </div>

      {message ? (
        <p
          role={message.bad ? 'alert' : 'status'}
          className={`rounded-xl px-4 py-3 text-sm ${message.bad ? 'bg-[var(--danger-soft)] text-[var(--danger)]' : 'bg-[var(--ok-soft)] text-[var(--ok)]'}`}
        >
          {message.text}
        </p>
      ) : null}

      <div className="grid items-start gap-5 lg:grid-cols-2">
        {GROUPS.map((group) => (
          <Card key={group.title} title={group.title}>
            <p className="-mt-2 mb-4 text-sm text-[var(--muted)]">{group.text}</p>
            <div className="flex flex-col gap-4">
              {group.ids.map((id) => {
                const rule = rules.find((item) => item.id === id);
                const [min, max] = rangeOf(id);
                return (
                  <Field
                    key={id}
                    id={id}
                    label={rule.label}
                    type="number"
                    step="1"
                    min={min}
                    max={max}
                    value={textOf(rule)}
                    error={problemOf(rule)}
                    onChange={(event) => {
                      const { value } = event.target;
                      setMessage(null);
                      setDraft((prev) => ({ ...prev, [id]: value }));
                    }}
                  />
                );
              })}
            </div>
          </Card>
        ))}
      </div>

      <Card title="Misol">
        <ul className="text-sm">
          {examples.map(([label, points]) => (
            <li key={label} className="flex justify-between gap-4 border-t border-[var(--border)] py-3 first:border-t-0 first:pt-0 last:pb-0">
              <span>{label}</span>
              <b className="shrink-0 tabular-nums">{formatPoints(points)} ball</b>
            </li>
          ))}
        </ul>
      </Card>

      <div className="flex flex-wrap gap-2">
        <Button type="submit" disabled={busy || blocked || !changed.length}>
          {busy ? 'Saqlanmoqda…' : 'Saqlash'}
        </Button>
        <Button variant="outline" disabled={busy} onClick={reset}>
          Boshlang'ich qiymatlar
        </Button>
      </div>
    </form>
  );
}
