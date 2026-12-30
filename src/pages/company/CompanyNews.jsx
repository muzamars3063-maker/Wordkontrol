// Ismatilla: e'lonlar va o'zgarmas jurnal.
// Direktor o'z jamoasiga yozadi. Admin hammaga (announcements) yoki bitta kompaniyaga (companyNews) yozadi.
import { useState } from 'react';
import { Trash2 } from 'lucide-react';
import { Badge, Button, Card, Field, IconButton, Pagination, SearchField, SelectField } from '../../components/ui.jsx';
import { useAuth } from '../../lib/auth.jsx';
import { formatDate, formatDateTime, isAnnouncementVisible } from '../../lib/data.js';
import { addDocItem, logJournal, removeDocItem, useCollection } from '../../lib/store.js';

const PAGE_SIZE = 10;

export default function CompanyNews() {
  const { user } = useAuth();
  const admin = user.role === 'admin';
  const mine = (item) => admin || item.companyId === user.companyId;
  const { items: own, error: newsError } = useCollection('companyNews', mine);
  const { items: common } = useCollection('announcements', () => admin);
  const { items, error: journalError } = useCollection('journals', mine);
  const { items: companies } = useCollection('companies');
  const [target, setTarget] = useState('');
  const [search, setSearch] = useState('');
  const [text, setText] = useState('');
  const [until, setUntil] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState(null);
  const [page, setPage] = useState(1);
  const newest = (a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt);
  const all = [...own.map((item) => ({ ...item, from: 'companyNews' })), ...common.map((item) => ({ ...item, from: 'announcements' }))].sort(newest);
  const companyName = (id) => companies.find((item) => item.id === id)?.name ?? (id ? "O'chirilgan kompaniya" : 'Hammaga');
  const query = search.trim().toLowerCase();
  const journal = items.filter((item) => `${item.actorName} ${item.detail}`.toLowerCase().includes(query)).sort(newest);
  const pages = Math.max(1, Math.ceil(journal.length / PAGE_SIZE));
  const current = Math.min(page, pages);

  async function run(action, done) {
    if (busy) return;
    setBusy(true);
    setMessage(null);
    try {
      await action();
      setMessage({ text: done });
    } catch {
      setMessage({ bad: true, text: "Bajarilmadi. Internetni tekshirib, qayta urinib ko'ring." });
    } finally {
      setBusy(false);
    }
  }

  function submit(event) {
    event.preventDefault();
    const clean = text.trim();
    if (!clean) {
      setMessage({ bad: true, text: "E'lon matnini yozing." });
      return;
    }
    run(async () => {
      const companyId = admin ? target || null : user.companyId;
      await addDocItem(companyId ? 'companyNews' : 'announcements', {
        companyId,
        text: clean,
        visibleUntil: until || null,
        createdBy: user.uid,
        createdAt: new Date().toISOString(),
      });
      await logJournal(user, 'news_created', `E'lon yozdi: "${clean}"`, companyId);
      setText('');
      setUntil('');
    }, "E'lon chiqdi. Jamoa uni bosh sahifasida va katta ekranda ko'radi.");
  }

  const remove = (item) =>
    run(async () => {
      await removeDocItem(item.from, item.id);
      await logJournal(user, 'news_deleted', `E'lonni o'chirdi: "${item.text}"`, item.companyId ?? null);
    }, "E'lon o'chirildi.");

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold tracking-tight sm:text-[40px]">E'lonlar va jurnal</h1>
      {message ? (
        <p
          role={message.bad ? 'alert' : 'status'}
          className={`rounded-xl px-4 py-3 text-sm ${message.bad ? 'bg-[var(--danger-soft)] text-[var(--danger)]' : 'bg-[var(--ok-soft)] text-[var(--ok)]'}`}
        >
          {message.text}
        </p>
      ) : null}
      <div className="grid items-start gap-5 lg:grid-cols-2">
        <Card title="Yangi e'lon">
          <form onSubmit={submit} noValidate className="flex flex-col gap-4">
            <Field
              id="news-text"
              label="Matn"
              placeholder="Masalan: ertaga soat 10:00 da yig'ilish"
              maxLength={300}
              value={text}
              onChange={(event) => setText(event.target.value)}
            />
            {admin ? (
              <SelectField
                id="news-target"
                label="Kimga"
                value={target}
                onChange={(event) => setTarget(event.target.value)}
                options={[{ value: '', label: 'Hamma kompaniyalar' }, ...companies.map((item) => ({ value: item.id, label: item.name }))]}
              />
            ) : null}
            <Field
              id="news-until"
              label="Qaysi kungacha ko'rinadi"
              hint="Bo'sh qolsa, o'chirguningizcha turadi."
              type="date"
              value={until}
              onChange={(event) => setUntil(event.target.value)}
            />
            <Button type="submit" disabled={busy}>
              E'lonni chiqarish
            </Button>
          </form>
        </Card>
        <Card title="E'lonlar">
          {newsError ? (
            <p role="alert" className="text-sm">E'lonlarni yuklab bo'lmadi. Sahifani yangilang.</p>
          ) : all.length === 0 ? (
            <p className="text-sm text-[var(--muted)]">Hozircha e'lon yo'q.</p>
          ) : (
            <ul>
              {all.map((item) => (
                <li key={item.id} className="flex items-start gap-3 border-t border-[var(--border)] py-3 first:border-t-0 first:pt-0 last:pb-0">
                  <div className="min-w-0 flex-1">
                    <p className="break-words text-sm">{item.text}</p>
                    <p className="mt-1 text-xs text-[var(--muted)]">
                      {admin ? `${companyName(item.companyId)} · ` : ''}
                      {formatDate(item.createdAt)}
                      {item.visibleUntil ? `, ${formatDate(item.visibleUntil)} gacha` : ''}
                    </p>
                  </div>
                  {isAnnouncementVisible(item, item.companyId) ? null : <Badge>Muddati tugagan</Badge>}
                  <IconButton label="E'lonni o'chirish" icon={Trash2} disabled={busy} onClick={() => remove(item)} />
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
      <Card title="Jurnal">
        <p className="-mt-2 mb-4 text-sm text-[var(--muted)]">Kim, qachon, nima qildi. Yozuvlarni hech kim o'zgartira olmaydi.</p>
        <SearchField
          label="Ism yoki amal"
          className="mb-4 max-w-sm"
          value={search}
          onChange={(event) => {
            setSearch(event.target.value);
            setPage(1);
          }}
        />
        {journalError ? (
          <p role="alert" className="text-sm">Jurnalni yuklab bo'lmadi. Sahifani yangilang.</p>
        ) : journal.length === 0 ? (
          <p className="text-sm text-[var(--muted)]">{query ? 'Yozuv topilmadi.' : "Hali yozuv yo'q."}</p>
        ) : (
          <ul>
            {journal.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE).map((item) => (
              <li key={item.id} className="flex flex-wrap justify-between gap-x-4 gap-y-1 border-t border-[var(--border)] py-3 text-sm first:border-t-0 first:pt-0">
                <span className="min-w-0 break-words">
                  <b className="font-semibold">{item.actorName}</b>: {item.detail}
                </span>
                <span className="text-xs text-[var(--muted)]">
                  {admin && item.companyId ? `${companyName(item.companyId)} · ` : ''}
                  {formatDateTime(item.createdAt)}
                </span>
              </li>
            ))}
          </ul>
        )}
        <Pagination page={current} pages={pages} onChange={setPage} />
      </Card>
    </div>
  );
}
