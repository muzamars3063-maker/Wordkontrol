import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Bell, Check, X } from 'lucide-react';
import { Badge, Button, Card, EmptyState, Field, IconButton, Pagination, SearchField, Select, Table, buttonClass } from './ui.jsx';
import { useAuth } from '../lib/auth.jsx';
import { formatDateTime } from '../lib/data.js';
import { STATUS_LABELS, STATUS_TONES, acceptTask, formatPoints, isOverdue, returnTask, startTask, submitTask, taskActions } from '../lib/points.js';
import { isManager } from '../lib/roles.js';
import { useCollection } from '../lib/store.js';
import { formatDueDate, normalizeTask } from '../lib/tasks.js';

const LIST_LIMIT = 50;
const ARCHIVE_STATUSES = ['done', 'cancelled'];

const timeOf = (value) => {
  const time = Date.parse(value || '');
  return Number.isFinite(time) ? time : 0;
};

export function normalizeChecklist(task) {
  const raw = task?.checklist ?? task?.checkList ?? task?.subtasks ?? [];
  if (Array.isArray(raw)) {
    return raw
      .map((item, index) => {
        if (typeof item === 'string') {
          return { id: `item-${index}`, text: item.trim(), done: false };
        }
        return {
          id: item?.id ?? `item-${index}`,
          text: String(item?.text ?? item?.label ?? item?.title ?? '').trim(),
          done: Boolean(item?.done ?? item?.checked ?? item?.completed),
        };
      })
      .filter((item) => item.text);
  }
  if (raw && typeof raw === 'object') {
    return Object.entries(raw)
      .map(([id, item]) => {
        if (typeof item === 'boolean') return { id, text: id, done: item };
        if (typeof item === 'string') return { id, text: item.trim(), done: false };
        return {
          id,
          text: String(item?.text ?? item?.label ?? item?.title ?? id).trim(),
          done: Boolean(item?.done ?? item?.checked ?? item?.completed),
        };
      })
      .filter((item) => item.text);
  }
  return [];
}

export function checklistProgress(task) {
  const items = normalizeChecklist(task);
  return { items, done: items.filter((item) => item.done).length, total: items.length };
}

export function TaskChecklist({ task, items: providedItems }) {
  const items = providedItems ?? normalizeChecklist(task);
  const total = items.length;
  const done = items.filter((item) => item.done).length;
  if (!total) return null;
  const percent = Math.round((done / total) * 100);
  return (
    <div className="min-w-0">
      <div className="flex flex-wrap items-center gap-2">
        <p className="text-sm font-semibold">Cheklist</p>
        <Badge tone={done === total ? 'ok' : 'neutral'}>
          {done}/{total}
        </Badge>
      </div>
      <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[var(--panel-soft)]">
        <div className="h-full rounded-full bg-[var(--accent)] transition-all" style={{ width: `${percent}%` }} />
      </div>
      <ul className="mt-3 space-y-2">
        {items.map((item) => (
          <li key={item.id} className="flex min-w-0 items-start gap-2 text-sm">
            {item.done ? (
              <Check size={16} aria-label="Bajarilgan" className="mt-0.5 shrink-0 text-[var(--ok)]" />
            ) : (
              <span aria-label="Bajarilmagan" className="mt-0.5 h-4 w-4 shrink-0 rounded-full border border-[var(--border)]" />
            )}
            <span className={`min-w-0 break-words ${item.done ? 'text-[var(--muted)] line-through' : ''}`}>{item.text}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

const JOURNAL_TITLES = {
  task_new: 'Vazifa yaratildi',
  task_start: 'Ish boshlandi',
  task_submit: 'Topshirildi',
  task_back: 'Qaytarildi',
  task_done: 'Qabul qilindi',
  task_move: "Holat o'zgardi",
  task_cancel: 'Bekor qilindi',
  task_restore: 'Qayta tiklandi',
};

function buildTaskTimeline(task, users, journals) {
  const nameOf = (uid) => users.find((item) => (item.uid ?? item.id) === uid)?.name ?? '';
  if (journals.length > 0) {
    return journals
      .map((item) => ({
        id: item.id,
        at: item.createdAt,
        title: JOURNAL_TITLES[item.action] ?? 'Harakat',
        text: item.detail ?? '',
        who: item.actorName ?? '',
      }))
      .sort((a, b) => timeOf(a.at) - timeOf(b.at));
  }

  const entries = [];
  const add = (id, at, title, text = '', who = '') => {
    if (!at && !text) return;
    entries.push({ id, at: at || '', title, text, who });
  };
  add('created', task.createdAt, 'Vazifa berildi', '', nameOf(task.createdBy));
  if (task.startedAt) add('started', task.startedAt, 'Ish boshlandi');
  if (task.submittedAt || task.submitNote) add('submitted', task.submittedAt || task.updatedAt, 'Topshirildi', task.submitNote ?? '');
  if (task.backReason) add('returned', task.returnedAt || task.backAt || task.submittedAt || task.updatedAt, 'Qaytarildi', task.backReason);
  if (task.completedAt) add('done', task.completedAt, 'Qabul qilindi');
  if (task.cancelledAt || task.cancelReason) add('cancelled', task.cancelledAt || task.updatedAt, 'Bekor qilindi', task.cancelReason ?? '');
  if (Array.isArray(task.comments)) {
    task.comments.forEach((item, index) => {
      add(
        `comment-${item.id ?? index}`,
        item.createdAt ?? item.at,
        'Izoh',
        item.text ?? item.message ?? '',
        item.authorName ?? item.byName ?? nameOf(item.authorUid ?? item.uid)
      );
    });
  }
  if (Array.isArray(task.history)) {
    task.history.forEach((item, index) => {
      add(
        `history-${item.id ?? index}`,
        item.createdAt ?? item.at,
        item.title ?? JOURNAL_TITLES[item.action] ?? 'Harakat',
        item.text ?? item.detail ?? '',
        item.actorName ?? item.byName ?? nameOf(item.actorUid ?? item.by ?? item.uid)
      );
    });
  }
  return entries.sort((a, b) => timeOf(a.at) - timeOf(b.at));
}

export function TaskTimeline({ task, users = [], journals = [] }) {
  const entries = useMemo(() => buildTaskTimeline(task, users, journals), [task, users, journals]);
  if (entries.length === 0) {
    return <p className="text-sm text-[var(--muted)]">Hozircha tarix yo'q.</p>;
  }
  return (
    <ol className="space-y-4">
      {entries.map((entry) => (
        <li key={entry.id} className="flex min-w-0 gap-3">
          <span className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full bg-[var(--accent)]" />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
              <p className="text-sm font-semibold">{entry.title}</p>
              {entry.who ? <p className="text-xs text-[var(--muted)]">{entry.who}</p> : null}
              {entry.at ? <p className="text-xs text-[var(--faint)]">{formatDateTime(entry.at)}</p> : null}
            </div>
            {entry.text ? <p className="mt-1 whitespace-pre-line break-words text-sm text-[var(--muted)]">{entry.text}</p> : null}
          </div>
        </li>
      ))}
    </ol>
  );
}

function ManagerTimeline({ task, users }) {
  const { items } = useCollection('journals', (item) => item.companyId === task.companyId);
  const mine = items.filter(
    (item) => item.taskId === task.id || (typeof item.detail === 'string' && item.detail.includes(task.title))
  );
  return <TaskTimeline task={task} users={users} journals={mine} />;
}

function isHttpLink(value) {
  return /^https?:\/\//.test(value ?? '');
}

export function TaskDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const home = user.role === 'admin' ? '/admin/vazifalar' : isManager(user) ? '/panel/doska' : user.role === 'mehmon' ? '/ish' : '/ish/doska';
  const sameCompany = (item) => user.role === 'admin' || item.companyId === user.companyId;
  const allowed = (item) => sameCompany(item) && (user.role !== 'mehmon' || item.assigneeUid === user.uid);
  const { items, loading, error } = useCollection('tasks', allowed);
  const { items: users } = useCollection('users', sameCompany);
  const { items: history } = useCollection('pointHistory', sameCompany);
  const [note, setNote] = useState('');
  const [link, setLink] = useState('');
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState(null);

  useEffect(() => {
    setNote('');
    setLink('');
    setReason('');
    setMessage(null);
  }, [id]);

  const found = items.find((item) => item.id === id);

  if (loading) return <p className="text-sm text-[var(--muted)]">Yuklanmoqda…</p>;
  if (error) {
    return (
      <p role="alert" className="rounded-xl bg-[var(--danger-soft)] px-4 py-3 text-sm text-[var(--danger)]">
        Vazifani yuklab bo'lmadi. Sahifani yangilang.
      </p>
    );
  }
  if (!found) {
    return (
      <Card>
        <EmptyState
          title="Vazifa topilmadi"
          text="U o'chirilgan yoki sizga tegishli emas."
          action={
            <Link to={home} className={buttonClass('outline')}>
              Vazifalarga qaytish
            </Link>
          }
        />
      </Card>
    );
  }

  const task = normalizeTask(found);
  const can = taskActions(task, user);
  const late = isOverdue(task);
  const pointsEntry = history.find((item) => item.taskId === id);
  const assignee = users.find((item) => (item.uid ?? item.id) === task.assigneeUid)?.name ?? task.assigneeName ?? (task.assigneeUid === user.uid ? user.name : "Jamoa a'zosi");
  const canReadJournal = user.role === 'admin' || isManager(user);
  const facts = [
    ['Kimga', assignee],
    ['Muddat', `${formatDueDate(task.dueDate)}${late ? ', kechikdi' : ''}`, late],
    ['Ball', task.points],
    ['Berilgan', formatDateTime(task.createdAt)],
    task.submittedAt ? ['Topshirilgan', formatDateTime(task.submittedAt)] : null,
    task.completedAt ? ['Qabul qilingan', formatDateTime(task.completedAt)] : null,
  ].filter(Boolean);

  async function run(action, done) {
    if (busy) return;
    setBusy(true);
    setMessage(null);
    try {
      const result = await action();
      setMessage({ text: done(result) });
    } catch (problem) {
      setMessage({ bad: true, text: problem?.message || "Saqlanmadi. Qayta urinib ko'ring." });
    } finally {
      setBusy(false);
    }
  }

  function finish(event) {
    event.preventDefault();
    const cleanNote = note.trim();
    const cleanLink = link.trim();
    if (!cleanNote) {
      setMessage({ bad: true, text: 'Nima qilganingizni izohda yozing.' });
      return;
    }
    if (cleanLink) {
      let valid = false;
      try {
        const url = new URL(cleanLink);
        valid = url.protocol === 'https:' || url.protocol === 'http:';
      } catch {
        valid = false;
      }
      if (!valid) {
        setMessage({ bad: true, text: 'Havola https:// bilan boshlanishi kerak.' });
        return;
      }
    }
    run(async () => {
      await submitTask(task, { note: cleanNote, link: cleanLink }, user);
      setNote('');
      setLink('');
    }, () => 'Ish tugadi, tasdiqlashga yuborildi.');
  }

  function reject(event) {
    event.preventDefault();
    if (reason.trim().length < 3) {
      setMessage({ bad: true, text: 'Qaytarish sababini yozing (kamida 3 belgi).' });
      return;
    }
    run(async () => {
      await returnTask(task, reason, user);
      setReason('');
    }, () => 'Vazifa xodimga qaytarildi.');
  }

  return (
    <div className="mx-auto min-w-0 max-w-3xl space-y-6">
      <Link to={home} className="inline-flex items-center gap-2 text-sm text-[var(--muted)] transition hover:text-[var(--text)]">
        <ArrowLeft size={16} aria-hidden="true" /> Vazifalar
      </Link>
      <div className="flex min-w-0 flex-wrap items-center gap-3">
        <h1 className="min-w-0 break-words text-2xl font-bold tracking-tight sm:text-3xl">{task.title}</h1>
        <Badge tone={STATUS_TONES[task.status]}>{STATUS_LABELS[task.status]}</Badge>
      </div>
      {message ? (
        <p
          role={message.bad ? 'alert' : 'status'}
          className={`break-words rounded-xl px-4 py-3 text-sm ${message.bad ? 'bg-[var(--danger-soft)] text-[var(--danger)]' : 'bg-[var(--ok-soft)] text-[var(--ok)]'}`}
        >
          {message.text}
        </p>
      ) : null}
      {task.status === 'back' || task.status === 'cancelled' ? (
        <p className="break-words rounded-xl bg-[var(--danger-soft)] px-4 py-3 text-sm text-[var(--danger)]">
          {task.status === 'back' ? `Tasdiqlanmadi: ${task.backReason || "Sabab ko'rsatilmagan"}` : `Bekor qilingan: ${task.cancelReason || "Sabab ko'rsatilmagan"}`}
        </p>
      ) : null}

      <Card>
        {task.description ? <p className="mb-5 whitespace-pre-line break-words leading-relaxed">{task.description}</p> : null}
        <dl className="grid grid-cols-2 gap-4 text-sm sm:grid-cols-3">
          {facts.map(([name, value, bad]) => (
            <div key={name} className="min-w-0">
              <dt className="text-[var(--muted)]">{name}</dt>
              <dd className={`mt-0.5 break-words font-semibold ${bad ? 'text-[var(--danger)]' : ''}`}>{value}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-5">
          <TaskChecklist task={task} />
        </div>
        {can.start ? (
          <Button
            variant="outline"
            className="mt-5"
            disabled={busy}
            onClick={() => run(() => startTask(task, user), () => 'Vazifa "Ishda" holatiga o\'tdi.')}
          >
            {task.status === 'back' ? 'Qayta boshlash' : 'Boshlash'}
          </Button>
        ) : null}
      </Card>

      {['check', 'done'].includes(task.status) && task.submitNote ? (
        <Card title="Topshirilgan ish">
          <p className="whitespace-pre-line break-words text-sm">{task.submitNote}</p>
          {isHttpLink(task.submitLink) ? (
            <a href={task.submitLink} target="_blank" rel="noopener noreferrer" className="mt-2 block break-all text-sm underline underline-offset-4">
              {task.submitLink}
            </a>
          ) : null}
          {pointsEntry ? <p className="mt-4 text-sm font-semibold text-[var(--ok)]">{formatPoints(pointsEntry.points)} ball yozildi</p> : null}
        </Card>
      ) : null}

      {can.review ? (
        <Card title="Tekshirish">
          <p className="mb-4 text-sm text-[var(--muted)]">
            Ishni ko'rib chiqing. Qabul qilsangiz holat, ball va tarix bitta amalda yoziladi.
          </p>
          <form onSubmit={reject} noValidate className="flex flex-col gap-4">
            <Field
              id="task-reason"
              label="Qaytarish sababi (majburiy)"
              placeholder="Nima noto'g'ri yoki nima yetishmayapti?"
              maxLength={500}
              value={reason}
              onChange={(event) => setReason(event.target.value)}
            />
            <div className="flex flex-wrap gap-2">
              <Button
                disabled={busy}
                onClick={() => run(() => acceptTask(task, user), (total) => `Tasdiqlandi: ${total} ball.`)}
              >
                Tasdiqlash
              </Button>
              <Button type="submit" variant="danger" disabled={busy}>
                Xodimga qaytarish
              </Button>
            </div>
          </form>
        </Card>
      ) : null}

      {can.submit ? (
        <Card title="Topshirish">
          <form onSubmit={finish} noValidate className="flex flex-col gap-4">
            <Field
              id="task-note"
              label="Izoh (majburiy)"
              placeholder="Masalan: hammasi joyida, tekshirib chiqing"
              maxLength={1000}
              value={note}
              onChange={(event) => setNote(event.target.value)}
            />
            <Field
              id="task-link"
              label="Havola (ixtiyoriy)"
              type="url"
              placeholder="https://"
              maxLength={500}
              value={link}
              onChange={(event) => setLink(event.target.value)}
            />
            <Button type="submit" disabled={busy} className="self-start">
              Tugatish
            </Button>
          </form>
        </Card>
      ) : null}

      <Card title="Tarix va izohlar">
        {canReadJournal ? <ManagerTimeline task={task} users={users} /> : <TaskTimeline task={task} users={users} />}
      </Card>
    </div>
  );
}

export function buildNotifications(tasks, user) {
  if (!user) return [];
  const manager = isManager(user);
  const list = [];
  const add = (task, type, title, text, at) => {
    if (!at) return;
    list.push({ id: `${task.id}:${type}:${at}`, type, title, text, at, taskId: task.id });
  };
  tasks.forEach((raw) => {
    const task = normalizeTask(raw);
    if (task.createdAt && task.createdBy !== user.uid) {
      const text = task.assigneeUid === user.uid ? `"${task.title}" sizga biriktirildi.` : `"${task.title}" vazifasi ochildi.`;
      add(task, 'new', 'Yangi vazifa', text, task.createdAt);
    }
    if (manager && task.status === 'check' && task.submittedAt) {
      add(task, 'check', 'Tekshiruv kutilmoqda', `"${task.title}" topshirildi, tasdiqlashingiz kerak.`, task.submittedAt);
    }
    if (task.backReason || task.status === 'back') {
      const at = task.returnedAt || task.backAt || task.submittedAt || task.updatedAt;
      add(task, 'back', 'Vazifa qaytarildi', `"${task.title}": ${task.backReason || "sabab ko'rsatilmagan"}`, at);
    }
    if (task.completedAt || task.status === 'done') {
      add(task, 'done', 'Vazifa qabul qilindi', `"${task.title}" qabul qilindi.`, task.completedAt || task.updatedAt);
    }
  });
  return list.sort((a, b) => timeOf(b.at) - timeOf(a.at));
}

const seenKey = (uid) => `wordkontrol:notifications:${uid}`;

function readSeen(uid) {
  if (!uid || typeof window === 'undefined') return '';
  try {
    return window.localStorage.getItem(seenKey(uid)) ?? '';
  } catch {
    return '';
  }
}

function writeSeen(uid, value) {
  if (!uid || typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(seenKey(uid), value);
  } catch {
    return;
  }
}

const NOTIFICATION_DOTS = {
  new: 'bg-[var(--accent)]',
  check: 'bg-[var(--warn)]',
  back: 'bg-[var(--danger)]',
  done: 'bg-[var(--ok)]',
};

export function NotificationsBell({ user: providedUser }) {
  const auth = useAuth();
  const user = providedUser ?? auth.user;
  const uid = user?.uid;
  const filter = (item) => {
    if (!user) return false;
    if (user.role === 'admin') return true;
    return item.companyId === user.companyId && (isManager(user) || item.assigneeUid === user.uid);
  };
  const { items: tasks, loading, error } = useCollection('tasks', filter);
  const [open, setOpen] = useState(false);
  const [seenAt, setSeenAt] = useState(() => readSeen(uid));
  const ref = useRef(null);

  useEffect(() => {
    setSeenAt(readSeen(uid));
  }, [uid]);

  useEffect(() => {
    if (!open) return undefined;
    const close = (event) => {
      if (event.key === 'Escape' || (event.type === 'pointerdown' && !ref.current?.contains(event.target))) setOpen(false);
    };
    document.addEventListener('pointerdown', close);
    document.addEventListener('keydown', close);
    return () => {
      document.removeEventListener('pointerdown', close);
      document.removeEventListener('keydown', close);
    };
  }, [open]);

  const events = useMemo(() => buildNotifications(tasks, user), [tasks, user]);
  const eventsToShow = events.slice(0, 20);
  const unread = events.filter((event) => timeOf(event.at) > timeOf(seenAt)).length;

  function toggle() {
    if (!open && uid) {
      const now = new Date().toISOString();
      writeSeen(uid, now);
      setSeenAt(now);
    }
    setOpen((value) => !value);
  }

  return (
    <div ref={ref} className="relative">
      <div className="relative">
        <IconButton label="Bildirishnomalar" icon={Bell} aria-expanded={open} onClick={toggle} />
        {unread > 0 ? (
          <span className="pointer-events-none absolute -right-0.5 -top-0.5 grid h-5 min-w-[20px] place-items-center rounded-full bg-[var(--danger)] px-1 text-[10px] font-bold leading-none text-[var(--on-accent)]">
            {unread > 9 ? '9+' : unread}
          </span>
        ) : null}
      </div>
      {open ? (
        <div
          role="dialog"
          aria-label="Bildirishnomalar"
          className="fixed inset-x-4 top-16 z-40 max-h-[70vh] overflow-y-auto rounded-2xl border border-[var(--border)] bg-[var(--panel-soft)] p-4 shadow-xl sm:absolute sm:inset-x-auto sm:right-0 sm:top-12 sm:w-96"
        >
          <div className="flex items-center justify-between gap-2">
            <p className="text-sm font-semibold">Bildirishnomalar</p>
            {unread > 0 ? <Badge tone="danger">{unread} yangi</Badge> : null}
          </div>
          {loading ? (
            <p className="mt-3 text-sm text-[var(--muted)]">Yuklanmoqda…</p>
          ) : error ? (
            <p role="alert" className="mt-3 text-sm text-[var(--danger)]">
              Bildirishnomalarni yuklab bo'lmadi.
            </p>
          ) : eventsToShow.length === 0 ? (
            <p className="mt-3 text-sm text-[var(--muted)]">Hozircha xabar yo'q.</p>
          ) : (
            <ul className="mt-2 divide-y divide-[var(--border)]">
              {eventsToShow.map((event) => (
                <li key={event.id}>
                  <Link
                    to={`${isManager(user) ? '/panel' : '/ish'}/vazifa/${event.taskId}`}
                    onClick={() => setOpen(false)}
                    className="flex min-w-0 gap-3 py-3 transition hover:opacity-80"
                  >
                    <span className={`mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ${NOTIFICATION_DOTS[event.type] ?? 'bg-[var(--muted)]'}`} />
                    <span className="min-w-0 flex-1">
                      <span className="block break-words text-sm font-semibold">{event.title}</span>
                      <span className="mt-0.5 block break-words text-sm text-[var(--muted)]">{event.text}</span>
                      <span className="mt-1 block text-xs text-[var(--faint)]">{formatDateTime(event.at)}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      ) : null}
    </div>
  );
}

const STATUS_OPTIONS = [
  { value: 'all', label: 'Hamma holatlar' },
  ...Object.entries(STATUS_LABELS).map(([value, label]) => ({ value, label })),
  { value: 'late', label: 'Kechikkan' },
  { value: 'archive', label: 'Arxiv' },
];

const muted = (value) => <span className="text-[var(--muted)]">{value}</span>;

const ADMIN_COLUMNS = [
  { key: 'title', label: 'Vazifa', render: (row) => <span className="font-medium">{row.title}</span> },
  { key: 'company', label: 'Kompaniya', render: (row) => muted(row.company) },
  { key: 'person', label: 'Kimga', render: (row) => muted(row.person) },
  { key: 'status', label: 'Holat', render: (row) => <Badge tone={STATUS_TONES[row.status]}>{STATUS_LABELS[row.status]}</Badge> },
  {
    key: 'checklist',
    label: 'Cheklist',
    render: (row) =>
      row.checklist.total > 0 ? (
        <span className={row.checklist.done === row.checklist.total ? 'font-semibold text-[var(--ok)]' : 'text-[var(--muted)]'}>
          {row.checklist.done}/{row.checklist.total}
        </span>
      ) : (
        muted('—')
      ),
  },
  { key: 'points', label: 'Ball' },
  {
    key: 'dueDate',
    label: 'Muddat',
    render: (row) => <span className={row.late ? 'text-[var(--danger)]' : 'text-[var(--muted)]'}>{formatDueDate(row.dueDate)}</span>,
  },
];

export function AdminTasksPage() {
  const { items: tasks, loading, error } = useCollection('tasks');
  const { items: companies } = useCollection('companies');
  const { items: users } = useCollection('users');
  const [filter, setFilter] = useState({ search: '', status: 'all', company: 'all' });
  const [page, setPage] = useState(1);
  const change = (key) => (event) => {
    const { value } = event.target;
    setFilter((prev) => ({ ...prev, [key]: value }));
    setPage(1);
  };

  const all = useMemo(() => {
    const companyNames = new Map(companies.map((item) => [item.id, item.name]));
    const names = new Map(users.map((item) => [item.uid ?? item.id, item.name]));
    return [...tasks]
      .sort((a, b) => (Date.parse(b.createdAt) || 0) - (Date.parse(a.createdAt) || 0))
      .slice(0, LIST_LIMIT)
      .map((task) => ({
        ...normalizeTask(task),
        late: isOverdue(task),
        company: companyNames.get(task.companyId) ?? '—',
        person: names.get(task.assigneeUid) ?? task.assigneeName ?? '—',
        checklist: checklistProgress(task),
      }));
  }, [tasks, companies, users]);

  const query = filter.search.trim().toLowerCase();
  const list = all.filter((task) => {
    const statusMatches =
      filter.status === 'all' ||
      (filter.status === 'late' && task.late) ||
      (filter.status === 'archive' && ARCHIVE_STATUSES.includes(task.status)) ||
      task.status === filter.status;
    if (!statusMatches) return false;
    if (filter.company !== 'all' && task.companyId !== filter.company) return false;
    if (!query) return true;
    const hay = [task.title, task.description, task.person, task.company, ...task.checklist.items.map((item) => item.text)]
      .filter(Boolean)
      .join(' ')
      .toLowerCase();
    return hay.includes(query);
  });
  const pages = Math.max(1, Math.ceil(list.length / 10));
  const current = Math.min(page, pages);

  if (loading) return <p className="text-sm text-[var(--muted)]">Yuklanmoqda…</p>;
  if (error) {
    return (
      <p role="alert" className="rounded-xl bg-[var(--danger-soft)] px-4 py-3 text-sm text-[var(--danger)]">
        Vazifalarni yuklab bo'lmadi. Sahifani yangilang.
      </p>
    );
  }
  return (
    <div className="min-w-0 space-y-6">
      <h1 className="text-3xl font-bold tracking-tight sm:text-[40px]">Barcha vazifalar</h1>
      <Card title={`${list.length} ta vazifa${filter.status === 'archive' ? ' (arxiv)' : ''}`}>
        <div className="mb-4 grid grid-cols-1 gap-3 md:grid-cols-3">
          <SearchField label="Vazifa, odam yoki kompaniya" value={filter.search} onChange={change('search')} />
          <Select aria-label="Holat" options={STATUS_OPTIONS} value={filter.status} onChange={change('status')} />
          <Select
            aria-label="Kompaniya"
            options={[{ value: 'all', label: 'Hamma kompaniyalar' }, ...companies.map((item) => ({ value: item.id, label: item.name }))]}
            value={filter.company}
            onChange={change('company')}
          />
        </div>
        {filter.status === 'archive' ? (
          <p className="mb-4 text-xs text-[var(--muted)]">Arxiv: qabul qilingan va bekor qilingan vazifalar.</p>
        ) : null}
        {list.length ? (
          <Table columns={ADMIN_COLUMNS} rows={list.slice((current - 1) * 10, current * 10)} />
        ) : (
          <EmptyState
            title={all.length ? 'Mos vazifa topilmadi' : "Hali vazifa yo'q"}
            text={all.length ? "Qidiruv yoki filtrni o'zgartiring." : 'Direktorlar vazifa bersa, shu yerda chiqadi.'}
          />
        )}
        <Pagination page={current} pages={pages} onChange={setPage} />
      </Card>
    </div>
  );
}

const PROBLEM_PAIRS = [
  [
    "Vazifa Telegramda yozilib yo'qolardi, kim bajarishi esdan chiqardi.",
    "Endi hamma vazifa bitta joyda: kimda, qaysi bosqichda va muddati qachon — hammasi ko'rinadi.",
  ],
  ["Kim qancha ishlaganini hech kim aniq bilmaydi.", "Taymer ish va tanaffusni o'zi yozadi, direktor kun bo'yicha ko'radi."],
  ["Ish bitdimi yoki yo'qmi, har safar so'rash kerak.", "Xodim “Tugatish”ni bosadi, direktor tasdiqlaydi yoki qaytaradi."],
  ["Yaxshi ishlagan odam ko'rinmay qoladi.", "Tasdiqlangan ish uchun ball yoziladi va reytingda ko'rinadi."],
];

export function MuammoYechimBlock() {
  return (
    <ul className="grid grid-cols-1 gap-5 md:grid-cols-2">
      {PROBLEM_PAIRS.map(([problem, solution]) => (
        <li key={problem} className="min-w-0 space-y-4 rounded-2xl border border-[var(--border)] bg-[var(--panel)] p-5 sm:p-6">
          <p className="flex min-w-0 gap-3 text-[var(--muted)]">
            <X size={20} aria-label="Muammo:" className="mt-0.5 shrink-0 text-[var(--danger)]" />
            <span className="min-w-0 break-words">{problem}</span>
          </p>
          <p className="flex min-w-0 gap-3 font-medium">
            <Check size={20} aria-label="Yechim:" className="mt-0.5 shrink-0 text-[var(--ok)]" />
            <span className="min-w-0 break-words">{solution}</span>
          </p>
        </li>
      ))}
    </ul>
  );
}

export default TaskDetailPage;
