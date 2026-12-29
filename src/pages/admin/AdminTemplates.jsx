import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Button, buttonClass } from '../../components/ui.jsx';
import { ROLE_LABELS } from '../../lib/roles.js';
import { useAuth } from '../../lib/auth.jsx';
import {
  LEVEL_MAP,
  TASK_TEMPLATES,
  applyTemplateToCompany,
  listCompanies,
  listCompanyMembers,
} from '../../lib/tasks.js';

export default function AdminTemplates() {
  const { user } = useAuth();
  const [companies, setCompanies] = useState([]);
  const [companyId, setCompanyId] = useState('');
  const [members, setMembers] = useState([]);
  const [assigneeUid, setAssigneeUid] = useState('');
  const [expandedId, setExpandedId] = useState(null);
  const [busyId, setBusyId] = useState(null);
  const [feedback, setFeedback] = useState(null);

  useEffect(() => {
    listCompanies()
      .then((list) => {
        setCompanies(list);
        if (list[0]?.id) setCompanyId(list[0].id);
      })
      .catch(() => setFeedback({ tone: 'error', message: "Kompaniyalarni yuklab bo'lmadi." }));
  }, []);

  useEffect(() => {
    if (!companyId) {
      setMembers([]);
      setAssigneeUid('');
      return;
    }
    listCompanyMembers(companyId)
      .then((list) => {
        setMembers(list);
        setAssigneeUid('');
      })
      .catch(() => setMembers([]));
  }, [companyId]);

  async function handleApply(template) {
    if (!companyId) {
      setFeedback({ tone: 'error', message: 'Avval kompaniyani tanlang.' });
      return;
    }
    setBusyId(template.id);
    setFeedback(null);
    try {
      const result = await applyTemplateToCompany({
        templateId: template.id,
        companyId,
        assigneeUid,
      }, user);
      const targetCompany = companies.find((c) => c.id === companyId)?.name || 'doskaga';
      setFeedback({
        tone: 'ok',
        message: `"${result.templateName}" shablonidan ${result.count} ta vazifa "${targetCompany}" doskasiga qo'shildi.`,
      });
    } catch (err) {
      setFeedback({
        tone: 'error',
        message: err?.message || "Shablonni qo'shib bo'lmadi.",
      });
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[var(--text)] sm:text-3xl">
            Shablonlar
          </h1>
          <p className="mt-1 text-sm text-[var(--muted)]">
            Tayyor vazifalar to'plami: oshxona, do'kon, IT. Bir tugma bilan doskaga qo'shiladi.
          </p>
        </div>
        <Link to="/vazifalar" className={buttonClass('outline', 'px-4 py-2 text-xs sm:text-sm')}>
          Doskani ochish →
        </Link>
      </div>

      <section className="rounded-xl border border-[var(--border)] bg-[var(--panel)] p-4 sm:p-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="flex flex-col gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
            Maqsadli kompaniya
            <select
              value={companyId}
              onChange={(e) => setCompanyId(e.target.value)}
              className="rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-sm font-medium normal-case tracking-normal text-[var(--text)] outline-none focus:border-[var(--accent)]"
            >
              {companies.map((company) => (
                <option key={company.id} value={company.id}>
                  {company.name} ({company.industry || '—'})
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
            Biriktirish tartibi
            <select
              value={assigneeUid}
              onChange={(e) => setAssigneeUid(e.target.value)}
              className="rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-sm font-medium normal-case tracking-normal text-[var(--text)] outline-none focus:border-[var(--accent)]"
            >
              <option value="">Xodimlar orasida navbat bilan taqsimlash</option>
              {members.map((member) => (
                <option key={member.uid} value={member.uid}>
                  {member.name} ({ROLE_LABELS[member.role]})
                </option>
              ))}
            </select>
          </label>
        </div>
      </section>

      {feedback ? (
        <div
          role="status"
          className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm font-medium ${
            feedback.tone === 'error'
              ? 'border-[var(--danger)] bg-[var(--danger-soft)] text-[var(--danger)]'
              : 'border-[var(--ok)] bg-[var(--ok-soft)] text-[var(--ok)]'
          }`}
        >
          <span>{feedback.message}</span>
          {feedback.tone === 'ok' ? (
            <Link to="/vazifalar" className="font-bold underline">
              Doskada ko'rish →
            </Link>
          ) : null}
        </div>
      ) : null}

      <section className="overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--panel)]">
        <ul className="divide-y divide-[var(--border)]">
          {TASK_TEMPLATES.map((template) => {
            const expanded = expandedId === template.id;
            const busy = busyId === template.id;

            return (
              <li key={template.id} className="p-4 transition hover:bg-[var(--panel-soft)] sm:p-5">
                <div className="flex flex-wrap items-center gap-4">
                  <span
                    className={`grid h-12 w-12 shrink-0 place-items-center rounded-xl text-lg font-extrabold ${template.accentClass}`}
                  >
                    {template.initial}
                  </span>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h2 className="text-base font-bold text-[var(--text)]">{template.name}</h2>
                      <span className="rounded-md border border-[var(--border)] bg-[var(--bg)] px-2 py-0.5 text-[11px] font-semibold text-[var(--muted)]">
                        {template.tasks.length} ta vazifa
                      </span>
                    </div>
                    <p className="mt-0.5 text-sm text-[var(--muted)]">{template.description}</p>
                    <button
                      type="button"
                      onClick={() => setExpandedId(expanded ? null : template.id)}
                      className="mt-1.5 text-xs font-semibold text-[var(--accent)] hover:underline"
                    >
                      {expanded ? "Ro'yxatni yashirish" : "Vazifalarni ko'rish"}
                    </button>
                  </div>

                  <Button
                    variant="soft"
                    disabled={busy || !companyId}
                    onClick={() => handleApply(template)}
                    className="shrink-0 px-5 py-2.5 font-bold"
                  >
                    {busy ? "Qo'shilmoqda..." : "Qo'shish"}
                  </Button>
                </div>

                {expanded ? (
                  <div className="mt-4 grid gap-2.5 border-t border-[var(--border)] pt-4 sm:grid-cols-2 lg:grid-cols-3">
                    {template.tasks.map((task) => {
                      const level = LEVEL_MAP[task.level] ?? LEVEL_MAP.medium;
                      return (
                        <div
                          key={task.title}
                          className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3.5"
                        >
                          <p className="text-sm font-bold text-[var(--text)]">{task.title}</p>
                          <p className="mt-1 line-clamp-2 text-xs text-[var(--muted)]">
                            {task.description}
                          </p>
                          <div className="mt-2.5 flex items-center justify-between gap-2 text-[11px]">
                            <span className={`rounded-md border px-2 py-0.5 font-semibold ${level.badgeClass}`}>
                              {level.label} · {level.points} ball
                            </span>
                            <span className="text-[var(--muted)]">
                              {task.dueOffsetDays === 0 ? 'Bugun' : `+${task.dueOffsetDays} kun`}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : null}
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
