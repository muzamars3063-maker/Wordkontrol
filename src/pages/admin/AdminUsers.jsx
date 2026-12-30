// Ibrohim: Foydalanuvchilar. Admin rolni o'zgartiradi, bloklaydi va o'chiradi.
import { useMemo, useState } from 'react';
import { Trash2 } from 'lucide-react';
import { Avatar, Badge, Button, Card, EmptyState, IconButton, Modal, Pagination, SearchField, Select, Table } from '../../components/ui.jsx';
import { ROLE_LABELS, useAuth } from '../../lib/auth.jsx';
import { removeMember, setMemberBlocked } from '../../lib/members.js';
import { logJournal, updateDocItem, useCollection } from '../../lib/store.js';

const PAGE_SIZE = 10;
// Direktor kompaniya egasi, admin sayt egasi: ularning roli o'zgarmaydi va o'chirilmaydi.
const STAFF = ['rahbar', 'xodim', 'mehmon'];
const option = (value) => ({ value, label: ROLE_LABELS[value] });
const ROLE_FILTER = [{ value: 'all', label: 'Hamma rollar' }, ...Object.keys(ROLE_LABELS).map(option), { value: 'blocked', label: 'Bloklangan' }];

export default function AdminUsers() {
  const { user: me } = useAuth();
  const { items: users, loading, error } = useCollection('users');
  const { items: companies } = useCollection('companies');
  const { items: tasks } = useCollection('tasks');
  const [search, setSearch] = useState('');
  const [role, setRole] = useState('all');
  const [page, setPage] = useState(1);
  const [leaving, setLeaving] = useState(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState(null);

  const companyNames = useMemo(() => new Map(companies.map((item) => [item.id, item.name])), [companies]);
  const query = search.trim().toLowerCase();
  const list = users
    .filter((item) => (role === 'all' || (role === 'blocked' ? item.blocked : item.role === role)) && `${item.name} ${item.email} ${companyNames.get(item.companyId) ?? ''}`.toLowerCase().includes(query))
    .sort((a, b) => a.name.localeCompare(b.name));
  const pages = Math.max(1, Math.ceil(list.length / PAGE_SIZE));
  const current = Math.min(page, pages);
  const openCount = (uid) => tasks.filter((task) => task.assigneeUid === uid && !['done', 'cancelled'].includes(task.status)).length;

  async function run(target, action, kind, detail) {
    if (busy) return;
    setBusy(true);
    setMessage(null);
    try {
      await action();
      await logJournal(me, kind, detail, target.companyId ?? null);
      setMessage({ text: `${detail}.` });
    } catch (reason) {
      setMessage({ bad: true, text: reason?.message || "Bajarilmadi. Qayta urinib ko'ring." });
    } finally {
      setBusy(false);
      setLeaving(null);
    }
  }
  const changeRole = (target, next) =>
    run(target, () => updateDocItem('users', target.uid, { role: next }), 'role_changed', `${target.name} endi ${ROLE_LABELS[next].toLowerCase()}`);
  const toggleBlock = (target) =>
    run(target, () => setMemberBlocked(target, !target.blocked), target.blocked ? 'user_unblocked' : 'user_blocked', `${target.name} ${target.blocked ? 'blokdan chiqarildi' : 'bloklandi'}`);
  const remove = () => run(leaving, () => removeMember(leaving), 'user_deleted', `${leaving.name} o'chirildi`);

  const columns = [
    {
      key: 'name',
      label: 'Ism',
      render: (row) => (
        <div className="flex items-center gap-3">
          <Avatar name={row.name} />
          <div className="min-w-0">
            <p className="font-medium">{row.name}</p>
            <p className="text-xs text-[var(--muted)]">{row.email.startsWith('mehmon-') ? 'QR bilan kirgan' : row.email}</p>
          </div>
        </div>
      ),
    },
    { key: 'company', label: 'Kompaniya', render: (row) => <span className="text-[var(--muted)]">{companyNames.get(row.companyId) ?? '—'}</span> },
    {
      key: 'role',
      label: 'Rol',
      render: (row) =>
        STAFF.includes(row.role) ? (
          <Select aria-label={`${row.name}: rol`} className="w-32" options={STAFF.map(option)} value={row.role} disabled={busy} onChange={(event) => changeRole(row, event.target.value)} />
        ) : (
          <Badge tone="accent">{ROLE_LABELS[row.role]}</Badge>
        ),
    },
    { key: 'blocked', label: 'Holat', render: (row) => <Badge tone={row.blocked ? 'danger' : 'ok'}>{row.blocked ? 'Bloklangan' : 'Faol'}</Badge> },
    {
      key: 'actions',
      label: '',
      render: (row) =>
        row.role === 'admin' ? null : (
          <div className="flex items-center justify-end gap-1">
            <Button variant="ghost" disabled={busy} onClick={() => toggleBlock(row)}>
              {row.blocked ? 'Ochish' : 'Bloklash'}
            </Button>
            {STAFF.includes(row.role) ? <IconButton label={`${row.name}: o'chirish`} icon={Trash2} disabled={busy} onClick={() => setLeaving(row)} /> : null}
          </div>
        ),
    },
  ];
  const openTasks = leaving ? openCount(leaving.uid) : 0;

  if (loading) return <p>Yuklanmoqda…</p>;
  if (error) return <p role="alert">Foydalanuvchilarni yuklab bo'lmadi. Sahifani yangilang.</p>;
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold tracking-tight sm:text-[40px]">Foydalanuvchilar</h1>
      {message ? (
        <p
          role={message.bad ? 'alert' : 'status'}
          className={`rounded-xl px-4 py-3 text-sm ${message.bad ? 'bg-[var(--danger-soft)] text-[var(--danger)]' : 'bg-[var(--ok-soft)] text-[var(--ok)]'}`}
        >
          {message.text}
        </p>
      ) : null}
      <Card title={`${list.length} kishi`}>
        <div className="mb-4 grid gap-3 sm:grid-cols-2">
          <SearchField
            label="Ism, email yoki kompaniya"
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(1);
            }}
          />
          <Select
            aria-label="Rol"
            options={ROLE_FILTER}
            value={role}
            onChange={(event) => {
              setRole(event.target.value);
              setPage(1);
            }}
          />
        </div>
        {list.length ? <Table columns={columns} rows={list.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE)} rowKey="uid" /> : <EmptyState title="Hech kim topilmadi" text="Qidiruv yoki filtrni o'zgartiring." />}
        <Pagination page={current} pages={pages} onChange={setPage} />
      </Card>
      <Modal open={Boolean(leaving)} title="Foydalanuvchi o'chirilsinmi?" onClose={() => setLeaving(null)}>
        {leaving ? (
          <>
            <p className="text-sm">
              {openTasks
                ? `${leaving.name}da ${openTasks} ta ochiq vazifa bor. Avval direktor ularni boshqa odamga bersin yoki bekor qilsin. Hozircha bloklab qo'yishingiz mumkin.`
                : `${leaving.name} saytga boshqa kira olmaydi. Buni ortga qaytarib bo'lmaydi.`}
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <Button variant="outline" onClick={() => setLeaving(null)}>
                {openTasks ? 'Yopish' : 'Qoldirish'}
              </Button>
              {openTasks ? null : (
                <Button variant="danger" disabled={busy} onClick={remove}>
                  O'chirish
                </Button>
              )}
            </div>
          </>
        ) : null}
      </Modal>
    </div>
  );
}
