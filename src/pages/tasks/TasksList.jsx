import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTaskMove } from '../../components/tasks/useTaskMove.jsx';
import { isManager } from '../../lib/roles.js';
import TaskSheet from '../../components/tasks/TaskSheet.jsx';
import TaskFormModal from '../../components/tasks/TaskFormModal.jsx';
import CancelTaskModal from '../../components/tasks/CancelTaskModal.jsx';
import { Button, Pagination, Select, buttonClass } from '../../components/ui.jsx';
import { useAuth } from '../../lib/auth.jsx';
import {
  LEVEL_MAP,
  STATUS_LABELS,
  TASK_COLUMNS,
  canCancelTask,
  canDragTask,
  canEditTask,
  cancelTask,
  columnOf,
  createTask,
  filterTasks,
  formatDueDate,
  isTaskOverdue,
  listCompanies,
  listCompanyMembers,
  overdueDays,
  restoreTask,
  sortTasksOverdueFirst,
  subscribeTasks,
  updateTask,
} from '../../lib/tasks.js';

const SELECT_CLASS =
  'rounded-lg border border-[var(--border)] bg-[var(--panel-soft)] px-3 py-2 text-xs font-medium text-[var(--text)] outline-none transition focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent-soft)] sm:text-sm';

const PAGE_SIZE = 8;

export default function TasksList() {
  const { user } = useAuth();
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
  const [openedId, setOpenedId] = useState('');

  const [formState, setFormState] = useState({ open: false, mode: 'create', task: null });
  const [cancelState, setCancelState] = useState({ open: false, task: null });

  const canManage = isManager(user);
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
        .catch(() => notify("Kompaniyalarni yuklab bo'lmadi.", 'error'));
    } else {
      setCompanyId(user.companyId || '');
    }
  }, [user, notify]);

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

  useEffect(() => setPage(1), [companyId, search, assigneeFilter, dueFilter, statusFilter]);
  const pages = Math.max(1, Math.ceil(visibleTasks.length / PAGE_SIZE));
  const current = Math.min(page, pages);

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

  const { move: handleStatusChange, noteModal } = useTaskMove(user, notify);

  async function handleFormSubmit(payload) {
    if (formState.mode === 'edit' && formState.task) {
      await updateTask(
        formState.task,
        payload,
        user
      );
      notify('Vazifa yangilandi.');
    } else {
      const result = await createTask({
        companyId,
        ...payload,
        members,
      }, user);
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
    <>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[var(--text)] sm:text-3xl">
            Vazifalar ro'yxati
          </h1>
          <p className="mt-1 text-sm text-[var(--muted)]">
            Qidiruv, odam va muddat bo'yicha filtr. Kechikkan vazifalar har doim tepada turadi.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {companies.length > 0 ? (
            <Select
              aria-label="Kompaniya"
              value={companyId}
              onChange={(event) => setCompanyId(event.target.value)}
              options={companies.map((company) => ({ value: company.id, label: company.name }))}
            />
          ) : null}
          {overdueCount > 0 ? (
            <span className="rounded-lg border border-[var(--danger)] bg-[var(--danger-soft)] px-3 py-1.5 text-xs font-bold text-[var(--danger)]">
              {overdueCount} ta kechikkan
            </span>
          ) : (
            <span className="rounded-lg border border-[var(--ok)] bg-[var(--ok-soft)] px-3 py-1.5 text-xs font-semibold text-[var(--ok)]">
              Hammasi vaqtida
            </span>
          )}
          <Link to=".." relative="path" className={buttonClass('outline', 'px-3.5 py-2 text-xs sm:text-sm')}>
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
              ? 'border-[var(--danger)] bg-[var(--panel-soft)] text-[var(--danger)]'
              : 'border-[var(--ok)] bg-[var(--panel-soft)] text-[var(--ok)]'
          }`}
        >
          {toast.message}
        </div>
      ) : null}

      <section className="mb-5 rounded-xl border border-[var(--border)] bg-[var(--panel)] p-4">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1fr]">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Vazifa nomi, tavsif yoki odam..."
            className="w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2 text-sm text-[var(--text)] outline-none transition placeholder:text-[var(--muted)] focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent-soft)]"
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
              className="font-semibold text-[var(--accent)] hover:underline"
            >
              Filtrlarni tozalash
            </button>
          </div>
        ) : null}
      </section>

      <section className="overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--panel)]">
        {loading ? (
          <div className="p-8 text-center text-sm text-[var(--muted)]">Yuklanmoqda...</div>
        ) : visibleTasks.length === 0 ? (
          <div className="p-10 text-center">
            <p className="text-sm font-semibold text-[var(--text)]">Vazifa topilmadi</p>
            <p className="mt-1 text-xs text-[var(--muted)]">
              Qidiruv so'zini yoki filtrlarni o'zgartirib ko'ring.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[var(--border)] bg-[var(--bg)] text-[11px] uppercase tracking-wider text-[var(--muted)]">
                  <th className="px-4 py-3 font-semibold">Vazifa</th>
                  <th className="px-4 py-3 font-semibold">Kimga</th>
                  <th className="px-4 py-3 font-semibold">Muddat</th>
                  <th className="px-4 py-3 font-semibold">Daraja</th>
                  <th className="px-4 py-3 font-semibold">Holat</th>
                  {canManage ? <th className="px-4 py-3 text-right font-semibold">Amal</th> : null}
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {visibleTasks.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE).map((task) => {
                  const overdue = isTaskOverdue(task);
                  const late = overdueDays(task);
                  const level = LEVEL_MAP[task.level] ?? LEVEL_MAP.medium;
                  const canEditStatus = canDragTask(user, task);

                  return (
                    <tr
                      key={task.id}
                      className={`transition ${
                        overdue
                          ? 'bg-[var(--danger-soft)] hover:bg-[var(--danger-soft)]'
                          : task.status === 'cancelled'
                            ? 'bg-[var(--bg)] opacity-70'
                            : 'hover:bg-[var(--panel-soft)]'
                      }`}
                    >
                      <td className="px-4 py-3.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setOpenedId(task.id)}
                            className={`text-left font-semibold underline-offset-4 hover:underline ${
                              task.status === 'cancelled' ? 'line-through text-[var(--muted)]' : 'text-[var(--text)]'
                            }`}
                          >
                            {task.title}
                          </button>
                          {overdue ? (
                            <span className="rounded-md border border-[var(--danger)] bg-[var(--danger-soft)] px-2 py-0.5 text-[10px] font-bold text-[var(--danger)]">
                              Kechikkan · {late} kun
                            </span>
                          ) : null}
                        </div>
                        {task.description ? (
                          <p className="mt-0.5 line-clamp-1 text-xs text-[var(--muted)]">
                            {task.description}
                          </p>
                        ) : null}
                        {task.status === 'back' ? (
                          <p className="mt-1 text-xs text-[var(--danger)]">Qaytarildi: {task.backReason}</p>
                        ) : null}
                        {task.status === 'cancelled' && task.cancelReason ? (
                          <p className="mt-1 text-xs text-[var(--danger)]">
                            Sabab: {task.cancelReason}
                          </p>
                        ) : null}
                      </td>

                      <td className="px-4 py-3.5 text-[var(--muted)]">
                        {task.assigneeName || 'Biriktirilmagan'}
                      </td>

                      <td className="px-4 py-3.5">
                        <span className={overdue ? 'font-bold text-[var(--danger)]' : 'text-[var(--muted)]'}>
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
                          <span className="inline-flex rounded-md border border-[var(--danger)] bg-[var(--danger-soft)] px-2.5 py-0.5 text-xs font-bold text-[var(--danger)]">
                            Bekor qilingan
                          </span>
                        ) : canEditStatus ? (
                          <select
                            aria-label={`${task.title} holati`}
                            value={columnOf(task)}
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
                                className="text-xs font-semibold text-[var(--accent)] hover:underline"
                              >
                                Tiklash
                              </button>
                            ) : (
                              <>
                                <button
                                  type="button"
                                  hidden={!canEditTask(user, task)}
                                  onClick={() => setFormState({ open: true, mode: 'edit', task })}
                                  className="rounded-md border border-[var(--border)] bg-[var(--panel-soft)] px-2.5 py-1 text-xs font-semibold text-[var(--text)] transition hover:border-[var(--accent)]"
                                >
                                  Tahrirlash
                                </button>
                                <button
                                  type="button"
                                  hidden={!canCancelTask(user, task)}
                                  onClick={() => setCancelState({ open: true, task })}
                                  className="rounded-md border border-[var(--danger)] bg-[var(--danger-soft)] px-2.5 py-1 text-xs font-semibold text-[var(--danger)] transition hover:bg-[var(--danger-soft)]"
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
        )}
      </section>

      <Pagination page={current} pages={pages} onChange={setPage} />

      <TaskFormModal
        open={formState.open}
        mode={formState.mode}
        initialTask={formState.task}
        members={members}
        onClose={() => setFormState({ open: false, mode: 'create', task: null })}
        onSubmit={handleFormSubmit}
      />

      {noteModal}
      <TaskSheet task={tasks.find((task) => task.id === openedId)} user={user} onClose={() => setOpenedId('')} onMessage={notify} />

      <CancelTaskModal
        open={cancelState.open}
        task={cancelState.task}
        onClose={() => setCancelState({ open: false, task: null })}
        onConfirm={handleCancelConfirm}
      />
    </>
  );
}
