import News from '../../components/company/News.jsx';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTaskMove } from '../../components/tasks/useTaskMove.jsx';
import { isManager } from '../../lib/roles.js';
import TaskCard from '../../components/tasks/TaskCard.jsx';
import TaskSheet from '../../components/tasks/TaskSheet.jsx';
import TaskFormModal from '../../components/tasks/TaskFormModal.jsx';
import CancelTaskModal from '../../components/tasks/CancelTaskModal.jsx';
import { Button, SearchField, Select, buttonClass } from '../../components/ui.jsx';
import { useAuth } from '../../lib/auth.jsx';
import {
  TASK_COLUMNS,
  canCancelTask,
  canDragTask,
  canEditTask,
  cancelTask,
  columnOf,
  createTask,
  isTaskOverdue,
  listCompanies,
  listCompanyMembers,
  restoreTask,
  subscribeTasks,
  updateTask,
} from '../../lib/tasks.js';

function useActiveCompany(user, notify) {
  const [companies, setCompanies] = useState([]);
  const [companyId, setCompanyId] = useState(user?.companyId || '');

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

  return { companies, companyId, setCompanyId };
}

function KpiCard({ label, value, badge, badgeTone = 'neutral', icon }) {
  const toneClass =
    badgeTone === 'ok'
      ? 'border-[var(--ok)] bg-[var(--ok-soft)] text-[var(--ok)]'
      : badgeTone === 'danger'
        ? 'border-[var(--danger)] bg-[var(--danger-soft)] text-[var(--danger)]'
        : badgeTone === 'accent'
          ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
          : 'border-[var(--border)] bg-[var(--panel-soft)] text-[var(--muted)]';

  return (
    <div className="rounded-xl border border-[var(--border)] bg-[var(--panel)] p-4 sm:p-5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-[var(--muted)]">{label}</span>
        <span className="text-[var(--muted)]">{icon}</span>
      </div>
      <div className="mt-3 flex items-end justify-between gap-2">
        <span className="text-2xl font-extrabold tracking-tight text-[var(--text)] sm:text-3xl">
          {value}
        </span>
        {badge ? (
          <span className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${toneClass}`}>
            {badge}
          </span>
        ) : null}
      </div>
    </div>
  );
}

export default function TasksBoard() {
  const { user } = useAuth();

  const [toast, setToast] = useState(null);
  const notify = useCallback((message, tone = 'ok') => {
    setToast({ message, tone, id: Date.now() });
  }, []);
  const { companies, companyId, setCompanyId } = useActiveCompany(user, notify);
  const [members, setMembers] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCancelled, setShowCancelled] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const [formState, setFormState] = useState({ open: false, mode: 'create', task: null });
  const [cancelState, setCancelState] = useState({ open: false, task: null });

  const [dragState, setDragState] = useState(null);
  const [hoverCol, setHoverCol] = useState(null);
  const dragRef = useRef(null);
  const justDragged = useRef(false);
  const [openedId, setOpenedId] = useState('');
  const boardScrollRef = useRef(null);

  const canManage = isManager(user);
  const isEmployee = user?.role === 'xodim';

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(null), 3600);
    return () => clearTimeout(timer);
  }, [toast]);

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

  const { move: handleMove, noteModal } = useTaskMove(user, notify);

  const handleCardPointerDown = useCallback(
    (event, task) => {
      if (event.pointerType === 'mouse' && event.button !== 0) return;
      const cardEl = event.currentTarget.closest('[data-task-id]');
      const rect = cardEl.getBoundingClientRect();

      dragRef.current = {
        task,
        pointerId: event.pointerId,
        startX: event.clientX,
        startY: event.clientY,
        offsetX: event.clientX - rect.left,
        offsetY: event.clientY - rect.top,
        width: rect.width,
        active: false,
        hoverColumn: null,
      };
    },
    []
  );

  useEffect(() => {
    function detectColumn(clientX, clientY) {
      const els = document.elementsFromPoint(clientX, clientY);
      for (const el of els) {
        const colEl = el.closest?.('[data-column-key]');
        if (colEl) return colEl.getAttribute('data-column-key');
      }
      return null;
    }

    function onPointerMove(event) {
      const current = dragRef.current;
      if (!current || event.pointerId !== current.pointerId) return;

      const dx = event.clientX - current.startX;
      const dy = event.clientY - current.startY;
      if (!current.active && Math.hypot(dx, dy) < 6) return;

      current.active = true;
      const columnKey = detectColumn(event.clientX, event.clientY);
      current.hoverColumn = columnKey;

      const scroller = boardScrollRef.current;
      if (scroller) {
        const sRect = scroller.getBoundingClientRect();
        if (event.clientX < sRect.left + 48) {
          scroller.scrollLeft -= 12;
        } else if (event.clientX > sRect.right - 48) {
          scroller.scrollLeft += 12;
        }
      }

      setHoverCol(columnKey);
      setDragState({
        task: current.task,
        x: event.clientX - current.offsetX,
        y: event.clientY - current.offsetY,
        width: current.width,
      });
    }

    function finishDrag(event, cancelled = false) {
      const current = dragRef.current;
      if (!current) return;
      if (event && event.pointerId !== undefined && event.pointerId !== current.pointerId) return;

      const wasActive = current.active;
      // Surish tugaganda keladigan click oynani ochib yubormasin.
      justDragged.current = wasActive;
      setTimeout(() => {
        justDragged.current = false;
      }, 0);
      const targetCol = current.hoverColumn;
      const draggedTask = current.task;

      dragRef.current = null;
      setDragState(null);
      setHoverCol(null);

      if (wasActive && !cancelled && targetCol && targetCol !== columnOf(draggedTask)) {
        handleMove(draggedTask, targetCol);
      }
    }

    function onPointerCancel(event) {
      finishDrag(event, true);
    }

    function onKeyDown(event) {
      if (event.key === 'Escape' && dragRef.current) {
        finishDrag(null, true);
      }
    }

    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', finishDrag);
    window.addEventListener('pointercancel', onPointerCancel);
    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', finishDrag);
      window.removeEventListener('pointercancel', onPointerCancel);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [handleMove]);

  const activeTasks = useMemo(
    () => tasks.filter((task) => task.status !== 'cancelled'),
    [tasks]
  );

  const overdueCount = useMemo(
    () => activeTasks.filter((task) => isTaskOverdue(task)).length,
    [activeTasks]
  );

  const doneCount = useMemo(
    () => activeTasks.filter((task) => task.status === 'done').length,
    [activeTasks]
  );

  const inProgressCount = useMemo(
    () => activeTasks.filter((task) => ['work', 'back', 'check'].includes(task.status)).length,
    [activeTasks]
  );

  const completionPct = activeTasks.length > 0 ? Math.round((doneCount / activeTasks.length) * 100) : 0;

  const filteredTasks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return activeTasks;
    return activeTasks.filter((task) =>
      [task.title, task.description, task.assigneeName].filter(Boolean).join(' ').toLowerCase().includes(q)
    );
  }, [activeTasks, searchQuery]);

  const tasksByColumn = useMemo(() => {
    const map = { new: [], work: [], check: [], done: [] };
    filteredTasks.forEach((task) => {
      map[columnOf(task)].push(task);
    });
    return map;
  }, [filteredTasks]);

  const cancelledTasks = useMemo(
    () => tasks.filter((task) => task.status === 'cancelled'),
    [tasks]
  );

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
      notify(`"${task.title}" yana Yangi ustuniga qaytarildi.`);
    } catch (err) {
      notify(err?.message || "Tiklab bo'lmadi.", 'error');
    }
  }

  return (
    <>
      {user.role === 'rahbar' ? (
        <div className="mb-6 empty:hidden">
          <News companyId={user.companyId} />
        </div>
      ) : null}
      {/* Sarlavha qatori */}
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[var(--text)] sm:text-3xl">
            Vazifalar doskasi
          </h1>
          <p className="mt-1 text-sm text-[var(--muted)]">
            {isEmployee
              ? "O'zingizning kartalaringizni suring. \"Qabul qilindi\" ustunini faqat rahbar tasdiqlaydi."
              : "Real-vaqt doska: kartani ustundan ustunga suring. Telefonda karta burchagidagi nuqtalardan ushlang."}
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
          {cancelledTasks.length > 0 ? (
            <button
              type="button"
              onClick={() => setShowCancelled((prev) => !prev)}
              className={buttonClass('outline', 'px-3.5 py-2 text-xs sm:text-sm')}
            >
              Bekor ({cancelledTasks.length})
            </button>
          ) : null}
          <Link to="royxat" className={buttonClass('outline', 'px-3.5 py-2 text-xs sm:text-sm')}>
            Ro'yxat ko'rinishi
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

      <SearchField
        className="mb-6 max-w-md"
        placeholder="Vazifa yoki odam"
        value={searchQuery}
        onChange={(event) => setSearchQuery(event.target.value)}
      />

      {/* Qisqa raqamlar */}
      <div className="mb-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          label="Jami vazifalar"
          value={activeTasks.length}
          badge="Faol"
          badgeTone="accent"
          icon={
            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
              <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
            </svg>
          }
        />
        <KpiCard
          label="Ishda va tekshiruvda"
          value={inProgressCount}
          badge="Jarayonda"
          badgeTone="neutral"
          icon={
            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
              <circle cx="12" cy="12" r="9" />
              <path d="M12 7v5l3 2" />
            </svg>
          }
        />
        <KpiCard
          label="Kechikkanlar"
          value={overdueCount}
          badge={overdueCount > 0 ? 'Diqqat' : 'Toza'}
          badgeTone={overdueCount > 0 ? 'danger' : 'ok'}
          icon={
            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
              <circle cx="12" cy="12" r="9" />
              <path d="M12 8v4M12 16h.01" />
            </svg>
          }
        />
        <KpiCard
          label="Qabul qilindi"
          value={`${doneCount} / ${activeTasks.length}`}
          badge={`${completionPct}%`}
          badgeTone="ok"
          icon={
            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
              <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
              <polyline points="22 4 12 14.01 9 11.01" />
            </svg>
          }
        />
      </div>

      {toast ? (
        <div
          role="status"
          className={`fixed bottom-5 right-5 z-50 max-w-sm rounded-xl border px-4 py-3 text-sm font-medium shadow-2xl backdrop-blur ${
            toast.tone === 'error'
              ? 'border-[var(--danger)] bg-[var(--panel-soft)] text-[var(--danger)]'
              : 'border-[var(--ok)] bg-[var(--panel-soft)] text-[var(--ok)]'
          }`}
        >
          {toast.message}
        </div>
      ) : null}

      {loading ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {TASK_COLUMNS.map((col) => (
            <div
              key={col.key}
              className="h-72 animate-pulse rounded-xl border border-[var(--border)] bg-[var(--panel)]"
            />
          ))}
        </div>
      ) : (
        <div
          ref={boardScrollRef}
          className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-4 md:grid md:grid-cols-2 md:overflow-visible xl:grid-cols-4"
        >
          {TASK_COLUMNS.map((column) => {
            const list = tasksByColumn[column.key] || [];
            const isOver = hoverCol === column.key && Boolean(dragState);
            const isLockedDrop = isOver && isEmployee && column.key === 'done';

            return (
              <section
                key={column.key}
                data-column-key={column.key}
                aria-label={`${column.label} ustuni`}
                className={`flex min-h-[26rem] w-[82vw] max-w-[320px] shrink-0 snap-start flex-col rounded-xl border p-3.5 transition md:w-auto md:max-w-none ${
                  isLockedDrop
                    ? 'border-[var(--danger)] bg-[var(--danger-soft)] ring-2 ring-[var(--danger)]'
                    : isOver
                      ? `border-[var(--accent)] bg-[var(--accent-soft)] ring-2 ring-[var(--accent)]`
                      : 'border-[var(--border)] bg-[var(--panel)]'
                }`}
              >
                <div className="mb-3.5 flex items-center justify-between gap-2 px-0.5">
                  <div className="flex items-center gap-2">
                    <span
                      aria-hidden="true"
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: column.dot }}
                    />
                    <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--text)]">
                      {column.label}
                    </h2>
                    {isEmployee && column.key === 'done' ? (
                      <span
                        title="Faqat rahbar yoki direktor tasdiqlaydi"
                        className="rounded border border-[var(--border)] bg-[var(--panel-soft)] px-1.5 py-0.5 text-[10px] font-semibold text-[var(--muted)]"
                      >
                        Yopiq
                      </span>
                    ) : null}
                  </div>
                  <span className="rounded-md border border-[var(--border)] bg-[var(--panel-soft)] px-2 py-0.5 text-[11px] font-bold text-[var(--muted)]">
                    {list.length}
                  </span>
                </div>

                {isLockedDrop ? (
                  <p className="mb-2.5 rounded-lg border border-[var(--danger)] bg-[var(--danger-soft)] px-2.5 py-1.5 text-center text-xs font-semibold text-[var(--danger)]">
                    Xodim bu ustunga sura olmaydi
                  </p>
                ) : null}

                <div className="flex flex-1 flex-col gap-2.5">
                  {list.length === 0 ? (
                    <div className="grid flex-1 place-items-center rounded-xl border border-dashed border-[var(--border)] p-4 text-center text-xs text-[var(--muted)]">
                      {isOver ? "Kartani shu yerga qo'ying" : "Hozircha vazifa yo'q"}
                    </div>
                  ) : (
                    list.map((task) => {
                      const canDrag = canDragTask(user, task);
                      return (
                        <TaskCard
                          key={task.id}
                          task={task}
                          canDrag={canDrag}
                          canEdit={canEditTask(user, task)}
                          canCancel={canCancelTask(user, task)}
                          isDragging={dragState?.task?.id === task.id}
                          isEmployee={isEmployee}
                          onPointerDown={(e) => handleCardPointerDown(e, task)}
                          onEdit={(t) => setFormState({ open: true, mode: 'edit', task: t })}
                          onCancel={(t) => setCancelState({ open: true, task: t })}
                          onQuickMove={handleMove}
                          onOpen={(t) => !justDragged.current && setOpenedId(t.id)}
                        />
                      );
                    })
                  )}
                </div>
              </section>
            );
          })}
        </div>
      )}

      {showCancelled && cancelledTasks.length > 0 ? (
        <section className="mt-6 rounded-xl border border-[var(--border)] bg-[var(--panel)] p-5">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-sm font-bold uppercase tracking-wider text-[var(--text)]">
              Bekor qilingan vazifalar
            </h2>
            <button
              type="button"
              onClick={() => setShowCancelled(false)}
              className="text-xs font-semibold text-[var(--muted)] hover:text-[var(--text)]"
            >
              Yopish
            </button>
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {cancelledTasks.map((task) => (
              <div
                key={task.id}
                className="rounded-xl border border-dashed border-[var(--border)] bg-[var(--bg)] p-3.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm font-bold line-through opacity-75">{task.title}</p>
                  <span className="shrink-0 rounded-md border border-[var(--danger)] bg-[var(--danger-soft)] px-2 py-0.5 text-[10px] font-bold text-[var(--danger)]">
                    Bekor
                  </span>
                </div>
                <p className="mt-1 text-xs text-[var(--muted)]">
                  Mas'ul: {task.assigneeName || 'Biriktirilmagan'}
                </p>
                <p className="mt-2 rounded-lg border border-[var(--danger)] bg-[var(--danger-soft)] px-2.5 py-1.5 text-xs text-[var(--danger)]">
                  <strong>Sabab:</strong> {task.cancelReason || "Ko'rsatilmagan"}
                </p>
                {canManage ? (
                  <button
                    type="button"
                    onClick={() => handleRestore(task)}
                    className="mt-2.5 text-xs font-semibold text-[var(--accent)] hover:underline"
                  >
                    Yangi ustuniga qaytarish
                  </button>
                ) : null}
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {dragState ? (
        <div
          className="pointer-events-none fixed left-0 top-0 z-50"
          style={{
            transform: `translate3d(${dragState.x}px, ${dragState.y}px, 0)`,
            width: dragState.width || 260,
          }}
        >
          <TaskCard task={dragState.task} isOverlay />
        </div>
      ) : null}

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
