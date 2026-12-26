// Admin: kompaniyalar va to'lovlar (bo'lim egasi: Mubina).
import { useCallback, useEffect, useRef, useState } from 'react';
import Progress from '../../components/Progress.jsx';
import { Button, Field } from '../../components/ui.jsx';
import {
  REASON_MAX,
  approvePayment,
  buildApproval,
  loadAdminCompanies,
  rejectPayment,
  setCompanyActive,
} from '../../lib/adminBilling.js';
import { useAuth } from '../../lib/auth.jsx';
import { FREE_EMPLOYEE_LIMIT, PLAN_LABELS, formatMoney } from '../../lib/data.js';
import { getTariffState, toDate } from '../../lib/tariff.js';

function tashkentDate(value) {
  const date = toDate(value);
  return date ? date.toLocaleDateString('ru-RU', { timeZone: 'Asia/Tashkent' }) : '—';
}

const SOON_DAYS = 7;
const STATUS_LABELS = { pending: 'Kutilmoqda', approved: 'Tasdiqlandi', rejected: 'Rad etildi' };
const FILTERS = [
  { id: 'all', label: 'Hammasi', match: () => true },
  { id: 'pending', label: 'Kutilmoqda', match: (row) => row.pending.length > 0 },
  { id: 'pro', label: 'Pro', match: (row) => row.state.plan === 'pro' },
  { id: 'soon', label: 'Muddati tugayapti', match: (row) => row.state.plan === 'pro' && daysLeft(row.company) <= SOON_DAYS },
  { id: 'expired', label: "Muddati o'tgan", match: (row) => isExpired(row.company) },
  { id: 'free', label: 'Bepul', match: (row) => row.state.plan === 'free' },
  { id: 'stopped', label: "To'xtatilgan", match: (row) => row.company.active === false },
];

// Pro muddati tugashiga qolgan kunlar.
function daysLeft(company) {
  const date = toDate(company.paidUntil);
  return date ? Math.ceil((date.getTime() - Date.now()) / 86400000) : null;
}

function isExpired(company) {
  const date = toDate(company.paidUntil);
  return company.plan === 'pro' && date !== null && date < new Date();
}

function Stat({ label, value, accent }) {
  return (
    <div className="min-w-0 rounded-2xl border border-[var(--border)] bg-[var(--panel)] p-4">
      <p className="text-xs font-semibold uppercase tracking-wide text-[var(--muted)]">{label}</p>
      <p className={`mt-1 break-words text-2xl font-extrabold tracking-tight tabular-nums ${accent ? 'text-[var(--accent)]' : ''}`}>{value}</p>
    </div>
  );
}

function tashkentDateTime(value) {
  const date = toDate(value);
  return date
    ? date.toLocaleString('ru-RU', { timeZone: 'Asia/Tashkent', day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })
    : '—';
}

// Tasdiqlansa nima bo'lishi: { next } yoki { problem }.
function previewApproval(company, payment) {
  try {
    return { next: buildApproval(company, payment, company.memberCount) };
  } catch (error) {
    return { problem: error.message };
  }
}

function PendingPayment({ payment, company, stopped, busy, onApprove, onReject }) {
  const [rejecting, setRejecting] = useState(false);
  const [reason, setReason] = useState('');
  // Kompaniyasi topilmagan to'lovni tasdiqlab bo'lmaydi, faqat rad etiladi.
  const { next, problem } = company ? previewApproval(company, payment) : { problem: "Kompaniya topilmadi: to'lovni rad eting." };

  return (
    <div className="mt-4 rounded-xl bg-[var(--panel-soft)] p-4">
      <p className="text-xl font-extrabold tracking-tight">{formatMoney(payment.amount)}</p>
      <p className="mt-1 break-all text-sm text-[var(--muted)]">
        {Number(payment.people)} kishi, {Number(payment.months)} oy, chek {String(payment.receipt ?? '—')}
      </p>
      <p className="mt-1 text-sm text-[var(--muted)]">Yuborildi: {tashkentDateTime(payment.createdAt)}</p>
      {next ? (
        <p className="mt-2 text-sm font-medium">
          Tasdiqlasangiz: {tashkentDate(next.paidUntil)} gacha, {next.seats} o'rin.
        </p>
      ) : (
        <p role="alert" className="mt-2 text-sm font-medium text-[var(--danger)]">{problem}</p>
      )}
      {stopped ? (
        <p className="mt-2 text-sm font-medium text-[var(--danger)]">Kompaniya to'xtatilgan: tasdiqlasangiz ham muddat o'ta boshlaydi.</p>
      ) : null}
      {payment.duplicate ? (
        <p role="alert" className="mt-2 text-sm font-medium text-[var(--danger)]">Diqqat: bu chek raqami boshqa to'lovda ham bor.</p>
      ) : null}

      {rejecting ? (
        <form
          className="mt-3 flex flex-col gap-3"
          onSubmit={(event) => {
            event.preventDefault();
            onReject(reason);
          }}
        >
          <Field id={`reason-${payment.id}`} label="Rad etish sababi" maxLength={REASON_MAX} value={reason} onChange={(event) => setReason(event.target.value)} />
          <div className="flex flex-wrap gap-3">
            <Button type="submit" variant="outline" disabled={busy}>Rad etishni tasdiqlash</Button>
            <Button variant="ghost" disabled={busy} onClick={() => setRejecting(false)}>Bekor qilish</Button>
          </div>
        </form>
      ) : (
        <div className="mt-3 flex flex-wrap gap-3">
          <Button variant="soft" disabled={busy || !next} onClick={onApprove}>Tasdiqlash</Button>
          <Button variant="outline" disabled={busy} onClick={() => setRejecting(true)}>Rad etish</Button>
        </div>
      )}
    </div>
  );
}

function History({ payments }) {
  return (
    <ul className="mt-3 divide-y divide-[var(--border)] border-t border-[var(--border)]">
      {payments.map((payment) => (
        <li key={payment.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-sm">
          <div className="min-w-0">
            <p className="font-semibold">{formatMoney(payment.amount)}</p>
            <p className="break-all text-[var(--muted)]">
              {Number(payment.people)} kishi, {Number(payment.months)} oy, chek {String(payment.receipt ?? '—')}
            </p>
            <p className="text-[var(--muted)]">
              Yuborildi: {tashkentDateTime(payment.createdAt)}
              {payment.reviewedAt ? ` · Ko'rildi: ${tashkentDateTime(payment.reviewedAt)}` : ''}
            </p>
            {payment.rejectReason ? <p className="break-words text-[var(--danger)]">Sabab: {String(payment.rejectReason)}</p> : null}
          </div>
          <span className="rounded-full border border-[var(--border)] px-2.5 py-0.5 text-xs font-semibold">
            {STATUS_LABELS[payment.status] ?? String(payment.status)}
          </span>
        </li>
      ))}
    </ul>
  );
}

function CompanyCard({ row, busy, run, adminId }) {
  const { company, state, pending, history } = row;
  const [confirmStop, setConfirmStop] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const stopped = company.active === false;
  const isPro = state.plan === 'pro';
  const places = isPro ? state.limit : FREE_EMPLOYEE_LIMIT;
  const left = isPro ? daysLeft(company) : null;
  const badge = stopped ? "To'xtatilgan" : pending.length ? 'Kutilmoqda' : state.readOnly ? "Faqat ko'rish" : 'Faol';
  const badgeTone = stopped || state.readOnly ? 'bg-[var(--panel-soft)] text-[var(--danger)]' : 'bg-[var(--accent-soft)] text-[var(--accent)]';

  return (
    <li className={`rounded-2xl border bg-[var(--panel)] p-5 ${pending.length ? 'border-[var(--accent)] shadow-md' : 'border-[var(--border)]'}`}>
      <div className="flex items-start gap-3">
        <span aria-hidden="true" className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[var(--accent-soft)] text-lg font-extrabold text-[var(--accent)]">
          {String(company.name ?? '?').trim().charAt(0).toUpperCase()}
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="break-words text-lg font-extrabold leading-tight">{String(company.name ?? 'Nomsiz')}</h3>
          <p className="mt-1 text-sm text-[var(--muted)]">
            {company.memberCount} kishi · {PLAN_LABELS[state.plan]}
            {isPro ? ` · ${tashkentDate(company.paidUntil)} gacha` : ''}
            {isExpired(company) ? ` · muddati ${tashkentDate(company.paidUntil)} da tugagan` : ''}
          </p>
          <span className={`mt-2 inline-block rounded-full px-2.5 py-0.5 text-xs font-bold ${badgeTone}`}>{badge}</span>
          {left !== null && left <= SOON_DAYS ? (
            <span className="ml-2 text-xs font-bold text-[var(--danger)]">{left} kun qoldi</span>
          ) : null}
        </div>
      </div>

      <Progress
        className="mt-4"
        value={(company.memberCount * 100) / places}
        label={`O'rinlar: ${company.memberCount} / ${places}`}
      />

      {pending.map((payment) => (
        <PendingPayment
          key={payment.id}
          payment={payment}
          company={company}
          stopped={stopped}
          busy={busy}
          onApprove={() => run(() => approvePayment(payment.id, adminId))}
          onReject={(reason) => run(() => rejectPayment(payment.id, adminId, reason))}
        />
      ))}

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        {history.length ? (
          <Button variant="ghost" className="!px-0" aria-expanded={showHistory} onClick={() => setShowHistory((value) => !value)}>
            To'lovlar tarixi ({history.length}) {showHistory ? '▴' : '▾'}
          </Button>
        ) : (
          <span className="text-sm text-[var(--muted)]">{pending.length ? "Oldingi to'lov yo'q" : "To'lov bo'lmagan"}</span>
        )}
        {stopped ? (
          <Button variant="outline" disabled={busy} onClick={() => run(() => setCompanyActive(company.id, true))}>Qayta yoqish</Button>
        ) : confirmStop ? (
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-sm font-medium">To'xtatilsinmi?</p>
            <Button variant="outline" disabled={busy} onClick={async () => { await run(() => setCompanyActive(company.id, false)); setConfirmStop(false); }}>
              Ha, to'xtatish
            </Button>
            <Button variant="ghost" disabled={busy} onClick={() => setConfirmStop(false)}>Yo'q</Button>
          </div>
        ) : (
          <Button variant="ghost" className="!px-0" disabled={busy} onClick={() => setConfirmStop(true)}>To'xtatish</Button>
        )}
      </div>
      {showHistory ? <History payments={history} /> : null}
    </li>
  );
}

export default function AdminCompanies() {
  const { user } = useAuth();
  const [view, setView] = useState({ status: 'loading', data: null });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  // Ikki marta bosishni holat yangilanishidan oldin to'xtatadi.
  const locked = useRef(false);

  const refresh = useCallback(async () => {
    try {
      setView({ status: 'ready', data: await loadAdminCompanies() });
    } catch {
      setView({ status: 'error', data: null });
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  async function run(action) {
    if (locked.current) return;
    locked.current = true;
    setBusy(true);
    setError('');
    try {
      await action();
    } catch (problem) {
      // Firebase xatolarida 'code' bor, ularning matni inglizcha.
      setError(problem.code ? "Amal bajarilmadi. Internet va huquqlarni tekshiring." : problem.message);
    }
    await refresh();
    locked.current = false;
    setBusy(false);
  }

  if (view.status === 'loading') return <p className="text-sm text-[var(--muted)]">Ma'lumotlar yuklanmoqda...</p>;
  if (view.status === 'error') {
    return (
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--panel)] p-6 text-center">
        <p role="alert" className="text-sm text-[var(--danger)]">Kompaniyalarni yuklab bo'lmadi.</p>
        <Button className="mt-4" onClick={refresh}>Qayta yuklash</Button>
      </div>
    );
  }

  const { companies, payments, paymentsError } = view.data;
  // Kompaniyasi o'chirilgan to'lovni ham rad etish mumkin bo'lsin.
  const orphans = payments.filter((item) => item.status === 'pending' && !companies.some((company) => company.id === item.companyId));
  const allPending = payments.filter((item) => item.status === 'pending');
  const table = companies.map((company) => {
    const own = payments.filter((item) => item.companyId === company.id);
    return {
      company,
      state: getTariffState(company),
      pending: own.filter((item) => item.status === 'pending'),
      history: own.filter((item) => item.status !== 'pending'),
    };
  });
  const current = FILTERS.find((item) => item.id === filter);
  const needle = search.trim().toLowerCase();
  // To'lovi kutayotgan kompaniyalar tepada.
  const visible = table
    .filter((row) => current.match(row) && String(row.company.name).toLowerCase().includes(needle))
    .sort((a, b) => b.pending.length - a.pending.length || String(a.company.name).localeCompare(String(b.company.name)));

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-5">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight">Kompaniyalar va to'lovlar</h1>
        <p className="mt-1 text-sm text-[var(--muted)]">Sinov to'lovi: haqiqiy pul olinmaydi.</p>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Kutilayotgan" value={allPending.length} accent={allPending.length > 0} />
        <Stat label="Kutilayotgan summa" value={formatMoney(allPending.reduce((sum, item) => sum + item.amount, 0))} />
        <Stat label="Pro kompaniya" value={table.filter((row) => row.state.plan === 'pro').length} />
        <Stat label="Faqat ko'rish" value={table.filter((row) => row.state.readOnly).length} />
      </div>

      <div className="flex flex-col gap-3">
        <Field id="company-search" label="Qidirish" type="search" placeholder="Kompaniya nomi..." value={search} onChange={(event) => setSearch(event.target.value)} />
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filtr">
          {FILTERS.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={filter === item.id}
              onClick={() => setFilter(item.id)}
              className={`rounded-full border px-3.5 py-1.5 text-sm font-medium transition ${
                filter === item.id
                  ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--on-accent)]'
                  : 'border-[var(--border)] bg-[var(--panel)] text-[var(--muted)] hover:border-[var(--accent)]'
              }`}
            >
              {item.label} ({table.filter(item.match).length})
            </button>
          ))}
        </div>
      </div>

      {error ? <p role="alert" className="rounded-xl bg-[var(--accent-soft)] p-4 text-sm font-medium">{error}</p> : null}
      {paymentsError ? (
        <p role="alert" className="rounded-xl bg-[var(--accent-soft)] p-4 text-sm font-medium">To'lovlarni yuklab bo'lmadi. Kompaniyalar ro'yxati ko'rsatilmoqda.</p>
      ) : null}
      {orphans.map((payment) => (
        <div key={payment.id} className="rounded-2xl border border-[var(--border)] bg-[var(--panel)] p-5">
          <p className="text-sm font-medium">Kompaniyasi topilmagan to'lov</p>
          <PendingPayment
            payment={payment}
            busy={busy}
            onApprove={() => run(() => approvePayment(payment.id, user?.uid))}
            onReject={(reason) => run(() => rejectPayment(payment.id, user?.uid, reason))}
          />
        </div>
      ))}

      {visible.length === 0 ? (
        <p className="p-8 text-center text-sm text-[var(--muted)]">{companies.length ? 'Hech narsa topilmadi.' : "Hali kompaniya yo'q."}</p>
      ) : (
        <ul className="grid items-start gap-3 lg:grid-cols-2">
          {visible.map((row) => (
            <CompanyCard key={row.company.id} row={row} busy={busy} run={run} adminId={user?.uid} />
          ))}
        </ul>
      )}
    </div>
  );
}
