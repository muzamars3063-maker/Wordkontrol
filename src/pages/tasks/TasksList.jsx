import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import TasksLayout from '../../components/tasks/TasksLayout.jsx';
import TaskFormModal from '../../components/tasks/TaskFormModal.jsx';
import CancelTaskModal from '../../components/tasks/CancelTaskModal.jsx';
import { Button, EmptyState, Pagination, buttonClass } from '../../components/ui.jsx';
import { useAuth } from '../../lib/auth.jsx';
import {
  LEVEL_MAP,
  STATUS_LABELS,
  TASK_COLUMNS,
  canMoveTask,
  cancelTask,
  createTask,
  filterTasks,
  formatDueDate,
  isTaskOverdue,
  listCompanies,
  listCompanyMembers,
  moveTaskStatus,
  overdueDays,
  restoreTask,
  sortTasksOverdueFirst,
  subscribeTasks,
  updateTask,
} from '../../lib/tasks.js';

const SELECT_CLASS =
  'rounded-[10px] border border-[var(--border)] bg-[var(--panel-soft)] px-3.5 py-2.5 text-sm font-medium text-[var(--text)] outline-none transition focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent-soft)]';

const PAGE_SIZE = 8;

export default function TasksList() {
  const { user, firebaseReady } = useAuth();
  const [companies, setCompanies] = useState([]);
  const [companyId, setCompanyId] = useState(user?.companyId || '');
  const [members, setMembers] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);

  const [search, setSearch] = useState('');
  const [assigneeFilter, setAssigneeFilter] = useState('all');
  const [dueFilter, setDueFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [page, setPage] = useState(1);

  const [formState, setFormState] = useState({ open: false, mode: 'create', task: null });
  const [cancelState, setCancelState] = useState({ open: false, task: null });

  const canManage = user?.role === 'admin' || user?.role === 'direktor';
  const isEmployee = user?.role === 'xodim';

  const notify = useCallback((message, tone = 'ok') => {
    setToast({ message, tone, id: Date.now() });
  }, []);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    if (!user) return;
    if (user.role === 'admin') {
      listCompanies()
        .then((list) => {
          setCompanies(list);
          setCompanyId((prev) => prev || list[0]?.id || '');
        })
        .catch(() => {});
    } else {
      setCompanyId(user.companyId || '');
    }
  }, [user]);

  useEffect(() => {
    if (!companyId) {
      setMembers([]);
      return;
    }
    listCompanyMembers(companyId)
      .then(setMembers)
      .catch(() => setMembers([]));
  }, [companyId]);

  useEffect(() => {
    if (!companyId) {
      setTasks([]);
      setLoading(false);
      return undefined;
    }
    setLoading(true);
    const unsub = subscribeTasks(
      companyId,
      (list) => {
        setTasks(list);
        setLoading(false);
      },
      () => {
        setLoading(false);
        notify("Vazifalarni yuklab bo'lmadi.", 'error');
      }
    );
    return unsub;
  }, [companyId, notify]);

  const visibleTasks = useMemo(() => {
    const filtered = filterTasks(tasks, {
      search,
      assigneeUid: assigneeFilter,
      dueFilter,
      statusFilter,
    });
    return sortTasksOverdueFirst(filtered);
  }, [tasks, search, assigneeFilter, dueFilter, statusFilter]);

  useEffect(() => {
    setPage(1);
  }, [search, assigneeFilter, dueFilter, statusFilter, companyId]);

  const totalPages = Math.max(1, Math.ceil(visibleTasks.length / PAGE_SIZE));
  const pagedTasks = useMemo(
    () => visibleTasks.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE),
    [visibleTasks, page]
  );

  const overdueCount = useMemo(
    () => tasks.filter((task) => isTaskOverdue(task)).length,
    [tasks]
  );

  function resetFilters() {
    setSearch('');
    setAssigneeFilter('all');
    setDueFilter('all');
    setStatusFilter('all');
  }

  async function handleStatusChange(task, nextStatus) {
    const check = canMoveTask(user, task, nextStatus);
    if (!check.ok) {
      notify(check.reason, 'error');
      return;
    }
    try {
      await moveTaskStatus(task, nextStatus, user);
      notify(`"${task.title}" -> ${STATUS_LABELS[nextStatus]}`);
    } catch (err) {
      notify(err?.message || "Statusni yangilab bo'lmadi.", 'error');
    }
  }

  async function handleFormSubmit(payload) {
    if (formState.mode === 'edit' && formState.task) {
      const selected = members.find((m) => m.uid === payload.assigneeUid);
      await updateTask(
        formState.task.id,
        {
          ...payload,
          assigneeName: selected?.name || formState.task.assigneeName || '',
        },
        companyId
      );
      notify('Vazifa yangilandi.');
    } else {
      const result = await createTask({
        companyId,
        ...payload,
        members,
        createdBy: user?.name || user?.email || '',
      });
      notify(
        result.count > 1
          ? `Hammaga ${result.count} ta alohida vazifa ochildi!`
          : "Yangi vazifa qo'shildi."
      );
    }
  }

  async function handleCancelConfirm(task, reason) {
    await cancelTask(task, reason, user);
    notify(`"${task.title}" bekor qilindi.`);
  }

  async function handleRestore(task) {
    try {
      await restoreTask(task, user);
      notify(`"${task.title}" qayta tiklandi.`);
    } catch (err) {
      notify(err?.message || "Tiklab bo'lmadi.", 'error');
    }
  }

  const hasFilters =
    search.trim() !== '' ||
    assigneeFilter !== 'all' ||
    dueFilter !== 'all' ||
    statusFilter !== 'all';

  return (
    <TasksLayout
      companies={companies}
      companyId={companyId}
      onCompanyChange={setCompanyId}
      firebaseReady={firebaseReady}
      overdueCount={overdueCount}
      searchValue={search}
      onSearchChange={setSearch}
    >
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-[var(--text)] sm:text-[40px] sm:leading-[1.15]">
            Vazifalar ro'yxati
          </h1>
          <p className="mt-2 text-sm text-[var(--text-secondary)] sm:text-base">
            Qidiruv, odam va muddat bo'yicha filtr. Kechikkan vazifalar har doim tepada turadi.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {overdueCount > 0 ? (
            <span className="rounded-lg border border-rose-500/30 bg-rose-500/15 px-3 py-1.5 text-xs font-bold text-rose-400">
              {overdueCount} ta kechikkan
            </span>
          ) : (
            <span className="rounded-lg border border-emerald-500/25 bg-emerald-500/15 px-3 py-1.5 text-xs font-semibold text-emerald-400">
              Hammasi vaqtida
            </span>
          )}
          <Link to="/vazifalar" className={buttonClass('outline', 'px-3.5 py-2 text-xs sm:text-sm')}>
            Doska ko'rinishi
          </Link>
          {canManage ? (
            <Button
              onClick={() => setFormState({ open: true, mode: 'create', task: null })}
              className="px-4 py-2 text-xs sm:text-sm"
            >
              + Yangi vazifa
            </Button>
          ) : null}
        </div>
      </div>

      {toast ? (
        <div
          role="status"
          className={`fixed bottom-5 right-5 z-50 max-w-sm rounded-xl border px-4 py-3 text-sm font-medium shadow-2xl ${
            toast.tone === 'error'
              ? 'border-rose-500/35 bg-[#1b1114] text-rose-300'
              : 'border-emerald-500/35 bg-[#0f1916] text-emerald-300'
          }`}
        >
          {toast.message}
        </div>
      ) : null}

      <section className="mb-6 rounded-[16px] border border-[var(--border)] bg-[var(--panel)] p-4 sm:p-5">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1fr]">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Vazifa nomi, tavsif yoki odam..."
            className="w-full rounded-[10px] border border-[var(--border)] bg-[var(--bg-secondary)] px-3.5 py-2.5 text-sm text-[var(--text)] outline-none transition placeholder:text-[var(--muted)] focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent-soft)]"
          />

          <select
            aria-label="Odam bo'yicha filtr"
            value={assigneeFilter}
            onChange={(e) => setAssigneeFilter(e.target.value)}
            className={SELECT_CLASS}
          >
            <option value="all">Barcha odamlar</option>
            {members.map((member) => (
              <option key={member.uid} value={member.uid}>
                {member.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Muddat bo'yicha filtr"
            value={dueFilter}
            onChange={(e) => setDueFilter(e.target.value)}
            className={SELECT_CLASS}
          >
            <option value="all">Barcha muddatlar</option>
            <option value="overdue">Kechikkanlar</option>
            <option value="today">Bugun</option>
            <option value="week">Shu hafta (7 kun)</option>
            <option value="upcoming">Kelgusi</option>
            <option value="none">Muddat yo'q</option>
          </select>

          <select
            aria-label="Holat bo'yicha filtr"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className={SELECT_CLASS}
          >
            <option value="all">Barcha holatlar</option>
            {TASK_COLUMNS.map((col) => (
              <option key={col.key} value={col.key}>
                {col.label}
              </option>
            ))}
            <option value="cancelled">Bekor qilingan</option>
          </select>
        </div>

        {hasFilters ? (
          <div className="mt-3 flex items-center justify-between text-xs">
            <span className="text-[var(--muted)]">
              Natija: <strong className="text-[var(--text)]">{visibleTasks.length}</strong> ta vazifa
            </span>
            <button
              type="button"
              onClick={resetFilters}
              className="font-semibold text-[#a5b4fc] hover:underline"
            >
              Filtrlarni tozalash
            </button>
          </div>
        ) : null}
      </section>

      <section className="overflow-hidden rounded-[16px] border border-[var(--border)] bg-[var(--panel)]">
        {loading ? (
          <div className="p-8 text-center text-sm text-[var(--muted)]">Yuklanmoqda...</div>
        ) : visibleTasks.length === 0 ? (
          <div className="p-6">
            <EmptyState
              title="Vazifa topilmadi"
              description="Qidiruv so'zini yoki filtrlarni o'zgartirib ko'ring."
              icon={
                <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
                  <circle cx="11" cy="11" r="7" />
                  <path d="M21 21l-4.35-4.35" strokeLinecap="round" />
                </svg>
              }
              action={
                hasFilters ? (
                  <Button variant="outline" onClick={resetFilters}>
                    Filtrlarni tozalash
                  </Button>
                ) : null
              }
            />
          </div>
        ) : (
          <>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[var(--border)] bg-[var(--bg-secondary)] text-[12px] font-medium uppercase tracking-wider text-[var(--muted)]">
                  <th className="px-4 py-3.5">Vazifa</th>
                  <th className="px-4 py-3.5">Kimga</th>
                  <th className="px-4 py-3.5">Muddat</th>
                  <th className="px-4 py-3.5">Daraja</th>
                  <th className="px-4 py-3.5">Holat</th>
                  {canManage ? <th className="px-4 py-3.5 text-right">Amal</th> : null}
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {pagedTasks.map((task) => {
                  const overdue = isTaskOverdue(task);
                  const late = overdueDays(task);
                  const level = LEVEL_MAP[task.level] ?? LEVEL_MAP.medium;
                  const canEditStatus =
                    canManage || (isEmployee && task.assigneeUid === user.uid && task.status !== 'done' && task.status !== 'cancelled');

                  return (
                    <tr
                      key={task.id}
                      className={`transition ${
                        overdue
                          ? 'bg-rose-500/[0.06] hover:bg-rose-500/[0.1]'
                          : task.status === 'cancelled'
                            ? 'bg-[var(--bg)]/40 opacity-70'
                            : 'hover:bg-[var(--panel-soft)]/50'
                      }`}
                    >
                      <td className="px-4 py-3.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`font-semibold ${
                              task.status === 'cancelled' ? 'line-through text-[var(--muted)]' : 'text-[var(--text)]'
                            }`}
                          >
                            {task.title}
                          </span>
                          {overdue ? (
                            <span className="rounded-md border border-rose-500/30 bg-rose-500/15 px-2 py-0.5 text-[10px] font-bold text-rose-400">
                              Kechikkan · {late} kun
                            </span>
                          ) : null}
                        </div>
                        {task.description ? (
                          <p className="mt-0.5 line-clamp-1 text-xs text-[var(--muted)]">
                            {task.description}
                          </p>
                        ) : null}
                        {task.status === 'cancelled' && task.cancelReason ? (
                          <p className="mt-1 text-xs text-rose-400">
                            Sabab: {task.cancelReason}
                          </p>
                        ) : null}
                      </td>

                      <td className="px-4 py-3.5 text-[var(--muted)]">
                        {task.assigneeName || 'Biriktirilmagan'}
                      </td>

                      <td className="px-4 py-3.5">
                        <span className={overdue ? 'font-bold text-rose-400' : 'text-[var(--muted)]'}>
                          {formatDueDate(task.dueDate)}
                        </span>
                      </td>

                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-flex rounded-md border px-2 py-0.5 text-[11px] font-semibold ${level.badgeClass}`}
                        >
                          {level.label} · {task.points} ball
                        </span>
                      </td>

                      <td className="px-4 py-3.5">
                        {task.status === 'cancelled' ? (
                          <span className="inline-flex rounded-md border border-rose-500/30 bg-rose-500/15 px-2.5 py-0.5 text-xs font-bold text-rose-400">
                            Bekor qilingan
                          </span>
                        ) : canEditStatus ? (
                          <select
                            aria-label={`${task.title} holati`}
                            value={task.status}
                            onChange={(e) => handleStatusChange(task, e.target.value)}
                            className="rounded-md border border-[var(--border)] bg-[var(--panel-soft)] px-2.5 py-1 text-xs font-semibold text-[var(--text)] outline-none focus:border-[var(--accent)]"
                          >
                            {TASK_COLUMNS.map((col) => (
                              <option
                                key={col.key}
                                value={col.key}
                                disabled={isEmployee && col.key === 'done'}
                              >
                                {col.label}
                                {isEmployee && col.key === 'done' ? ' (yopiq)' : ''}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <span className="inline-flex rounded-md border border-[var(--border)] bg-[var(--panel-soft)] px-2.5 py-0.5 text-xs font-semibold text-[var(--muted)]">
                            {STATUS_LABELS[task.status]}
                          </span>
                        )}
                      </td>

                      {canManage ? (
                        <td className="px-4 py-3.5 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            {task.status === 'cancelled' ? (
                              <button
                                type="button"
                                onClick={() => handleRestore(task)}
                                className="text-xs font-semibold text-[#a5b4fc] hover:underline"
                              >
                                Tiklash
                              </button>
                            ) : (
                              <>
                                <button
                                  type="button"
                                  onClick={() => setFormState({ open: true, mode: 'edit', task })}
                                  className="rounded-md border border-[var(--border)] bg-[var(--panel-soft)] px-2.5 py-1 text-xs font-semibold text-[var(--text)] transition hover:border-[var(--accent)]"
                                >
                                  Tahrirlash
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setCancelState({ open: true, task })}
                                  className="rounded-md border border-rose-500/25 bg-rose-500/10 px-2.5 py-1 text-xs font-semibold text-rose-400 transition hover:bg-rose-500/20"
                                >
                                  Bekor
                                </button>
                              </>
                            )}
                          </div>
                        </td>
                      ) : null}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <Pagination
            page={page}
            totalPages={totalPages}
            totalItems={visibleTasks.length}
            pageSize={PAGE_SIZE}
            onPageChange={setPage}
          />
          </>
        )}
      </section>

      <TaskFormModal
        open={formState.open}
        mode={formState.mode}
        initialTask={formState.task}
        members={members}
        onClose={() => setFormState({ open: false, mode: 'create', task: null })}
        onSubmit={handleFormSubmit}
      />

      <CancelTaskModal
        open={cancelState.open}
        task={cancelState.task}
        onClose={() => setCancelState({ open: false, task: null })}
        onConfirm={handleCancelConfirm}
      />
    </TasksLayout>
  );
}
