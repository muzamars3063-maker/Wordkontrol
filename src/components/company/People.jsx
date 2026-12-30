import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ClipboardPlus, Trash2, UserPlus } from 'lucide-react';
import EmailField from '../EmailField.jsx';
import News from './News.jsx';
import PanelStats from '../panel.jsx';
import { DIRECTOR_EXTRAS } from './extras.js';
import Approvals from '../tasks/Approvals.jsx';
import TaskFormModal from '../tasks/TaskFormModal.jsx';
import { Button, Card, EmptyState, Field, IconButton, Modal, SelectField, buttonClass } from '../ui.jsx';
import FinishedVideos from '../../pages/time/FinishedVideos.jsx';
import { ROLE_LABELS, useAuth } from '../../lib/auth.jsx';
import { initials } from '../../lib/data.js';
import { cleanEmail, emailProblem } from '../../lib/email.js';
import { removeMember } from '../../lib/members.js';
import { useCollection } from '../../lib/store.js';
import { cancelTask, createTask, normalizeTask } from '../../lib/tasks.js';

const EMPTY = { name: '', jobTitle: '', role: 'xodim', email: '', password: '' };
const ROLES = ['xodim', 'rahbar'].map((value) => ({ value, label: ROLE_LABELS[value] }));
const GROUPS = [
  ['rahbar', 'Rahbarlar'],
  ['xodim', 'Xodimlar'],
  ['mehmon', 'Mehmonlar'],
];
const isOpen = (task) => !['done', 'cancelled'].includes(task.status);

function AddPerson({ open, onClose, onAdded }) {
  const { addEmployee } = useAuth();
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState('');
  const [checked, setChecked] = useState(false);
  const [busy, setBusy] = useState(false);
  const bind = (field) => ({
    id: `person-${field}`,
    value: form[field],
    onChange: (event) => setForm((prev) => ({ ...prev, [field]: event.target.value })),
  });

  async function submit(event) {
    event.preventDefault();
    if (busy) return;
    setError('');
    if (!form.name.trim()) return setError('Ismini yozing.');
    const email = cleanEmail(form.email);
    setForm((prev) => ({ ...prev, email }));
    setChecked(true);
    if (emailProblem(email)) return undefined;
    if (form.password.trim().length < 6) return setError("Parol kamida 6 belgi bo'lsin.");
    setBusy(true);
    try {
      const password = form.password.trim();
      const person = await addEmployee({ ...form, email, password });
      setForm(EMPTY);
      setChecked(false);
      onAdded({ ...person, password });
    } catch (reason) {
      setError(reason?.message || "Odam qo'shilmadi. Qayta urinib ko'ring.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Modal open={open} title="Odam qo'shish" onClose={onClose}>
      <form onSubmit={submit} className="flex flex-col gap-4" noValidate>
        <Field label="Ism" placeholder="Ali Valiyev" autoComplete="off" {...bind('name')} />
        <SelectField label="Kim bo'lib ishlaydi" options={ROLES} {...bind('role')} />
        <Field label="Lavozimi (shart emas)" placeholder="Oshpaz" autoComplete="off" {...bind('jobTitle')} />
        <EmailField
          id="person-email"
          placeholder="ali@gmail.com"
          autoComplete="off"
          value={form.email}
          onValue={(email) => setForm((prev) => ({ ...prev, email }))}
          checked={checked}
        />
        <Field label="Parol" placeholder="Kamida 6 belgi" autoComplete="off" hint="Shu email va parol bilan o'zi kiradi." {...bind('password')} />
        {error ? (
          <p role="alert" className="rounded-xl bg-[var(--danger-soft)] px-3 py-2 text-sm text-[var(--danger)]">
            {error}
          </p>
        ) : null}
        <Button type="submit" disabled={busy}>
          {busy ? "Qo'shilmoqda…" : "Qo'shish"}
        </Button>
      </form>
    </Modal>
  );
}

// Direktor: odam qo'shadi, har biriga alohida ish beradi, jamoadan chiqaradi.
export default function People() {
  const { user } = useAuth();
  const { items: users, loading, error: loadError } = useCollection('users', (item) => item.companyId === user.companyId);
  const { items: tasks } = useCollection('tasks', (item) => item.companyId === user.companyId);
  const [adding, setAdding] = useState(false);
  const [target, setTarget] = useState(null);
  const [leaving, setLeaving] = useState(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState(null);

  const members = useMemo(() => users.filter((item) => !item.blocked), [users]);
  const people = useMemo(
    () => users.filter((item) => item.uid !== user.uid && item.role !== 'direktor').sort((a, b) => a.name.localeCompare(b.name)),
    [users, user.uid]
  );
  const named = useMemo(() => {
    const names = new Map(users.map((item) => [item.uid, item.name]));
    return tasks.map((task) => normalizeTask({ ...task, assigneeName: names.get(task.assigneeUid) ?? '' }));
  }, [tasks, users]);
  const openTasks = (uid) => tasks.filter((task) => task.assigneeUid === uid && isOpen(task));

  async function giveTask(payload) {
    const { count } = await createTask({ companyId: user.companyId, ...payload, members }, user);
    const name = members.find((item) => item.uid === payload.assigneeUid)?.name;
    setMessage({ text: count > 1 || !name ? `${count} ta vazifa berildi.` : `${name}ga vazifa berildi: ${payload.title}` });
  }

  async function removePerson() {
    setBusy(true);
    try {
      // Egasiz ish qolmasin: ochiq vazifalari bekor qilinadi.
      for (const task of openTasks(leaving.uid)) await cancelTask(task, `${leaving.name} jamoadan chiqarildi`, user);
      await removeMember(leaving);
      setMessage({ text: `${leaving.name} jamoadan chiqarildi.` });
    } catch (reason) {
      setMessage({ bad: true, text: reason?.message || "Chiqarib bo'lmadi. Qayta urinib ko'ring." });
    } finally {
      setBusy(false);
      setLeaving(null);
    }
  }

  const addButton = (
    <Button onClick={() => setAdding(true)}>
      <UserPlus size={16} aria-hidden="true" /> Odam qo'shish
    </Button>
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-bold tracking-tight sm:text-[40px]">Direktor paneli</h1>
        {people.length ? addButton : null}
      </div>

      <News companyId={user.companyId} />
      {/* Telefonda pastki menyuga sig'maydigan bo'limlar */}
      <nav aria-label="Qo'shimcha bo'limlar" className="flex flex-wrap gap-2 md:hidden">
        {DIRECTOR_EXTRAS.map(({ to, label, icon: Icon }) => (
          <Link key={to} to={to} className={buttonClass('outline')}>
            <Icon size={16} aria-hidden="true" /> {label}
          </Link>
        ))}
      </nav>

      {message ? (
        <p
          role={message.bad ? 'alert' : 'status'}
          className={`break-words rounded-xl px-4 py-3 text-sm ${message.bad ? 'bg-[var(--danger-soft)] text-[var(--danger)]' : 'bg-[var(--accent-soft)]'}`}
        >
          {message.text}
        </p>
      ) : null}

      {people.length ? <PanelStats user={user} users={users} tasks={tasks} /> : null}
      <Approvals tasks={named} user={user} onMessage={setMessage} />
      {people.length ? <FinishedVideos user={user} users={users} /> : null}

      {loading || loadError ? (
        <p>{loadError ? "Jamoani yuklab bo'lmadi. Sahifani yangilang." : 'Yuklanmoqda…'}</p>
      ) : people.length === 0 ? (
        <Card>
          <EmptyState title="Jamoangizda hali odam yo'q" text="Rahbar yoki xodim qo'shing, keyin har biriga alohida ish bering." action={addButton} />
        </Card>
      ) : (
        GROUPS.map(([role, title]) => {
          const list = people.filter((item) => item.role === role);
          if (!list.length) return null;
          return (
            <Card key={role} title={`${title} · ${list.length}`}>
              <ul>
                {list.map((person) => (
                  <li key={person.uid} className="flex flex-wrap items-center gap-3 border-t border-[var(--border)] py-4 first:border-t-0 first:pt-0 last:pb-0">
                    <span aria-hidden="true" className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[var(--accent-soft)] text-sm font-bold">
                      {initials(person.name)}
                    </span>
                    <div className="min-w-0 flex-1 basis-40">
                      <p className="break-words font-semibold">{person.name}</p>
                      <p className="break-words text-sm text-[var(--muted)]">
                        {[person.jobTitle, person.email].filter(Boolean).join(' · ')}
                      </p>
                    </div>
                    <span className="text-sm text-[var(--muted)]">{openTasks(person.uid).length} ta ochiq ish</span>
                    <div className="flex items-center gap-1">
                      <Button variant="outline" disabled={person.blocked} onClick={() => setTarget(person)}>
                        <ClipboardPlus size={16} aria-hidden="true" /> {person.blocked ? 'Bloklangan' : 'Ish berish'}
                      </Button>
                      <IconButton label={`${person.name}: jamoadan chiqarish`} icon={Trash2} onClick={() => setLeaving(person)} />
                    </div>
                  </li>
                ))}
              </ul>
            </Card>
          );
        })
      )}

      <AddPerson
        open={adding}
        onClose={() => setAdding(false)}
        onAdded={(person) => {
          setAdding(false);
          setMessage({ text: `${person.name} qo'shildi. Kirish uchun email: ${person.email}, parol: ${person.password}` });
        }}
      />
      <TaskFormModal open={Boolean(target)} members={members} presetUid={target?.uid} onClose={() => setTarget(null)} onSubmit={giveTask} />
      <Modal open={Boolean(leaving)} title="Jamoadan chiqarilsinmi?" onClose={() => setLeaving(null)}>
        {leaving ? (
          <>
            <p className="text-sm">
              {leaving.name} saytga kira olmaydi.
              {openTasks(leaving.uid).length ? ` ${openTasks(leaving.uid).length} ta ochiq vazifasi bekor qilinadi.` : ''}
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <Button variant="outline" onClick={() => setLeaving(null)}>
                Qoldirish
              </Button>
              <Button variant="danger" disabled={busy} onClick={removePerson}>
                {busy ? 'Chiqarilmoqda…' : 'Chiqarish'}
              </Button>
            </div>
          </>
        ) : null}
      </Modal>
    </div>
  );
}
