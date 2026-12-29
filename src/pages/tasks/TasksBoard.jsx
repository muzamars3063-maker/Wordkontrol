import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import TasksLayout from '../../components/tasks/TasksLayout.jsx';
import TaskCard from '../../components/tasks/TaskCard.jsx';
import TaskFormModal from '../../components/tasks/TaskFormModal.jsx';
import CancelTaskModal from '../../components/tasks/CancelTaskModal.jsx';
import { Button, buttonClass } from '../../components/ui.jsx';
import { useAuth } from '../../lib/auth.jsx';
import {
  TASK_COLUMNS,
  canMoveTask,
  cancelTask,
  createTask,
  isTaskOverdue,
  listCompanies,
  listCompanyMembers,
  moveTaskStatus,
  restoreTask,
  subscribeTasks,
  updateTask,
} from '../../lib/tasks.js';

function useActiveCompany(user) {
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
        .catch(() => {});
    } else {
      setCompanyId(user.companyId || '');
    }
  }, [user]);

  return { companies, companyId, setCompanyId };
}

function KpiCard({ label, value, badge, badgeTone = 'neutral', icon }) {
  const toneClass =
    badgeTone === 'ok'
      ? 'border-[#22C55E]/30 bg-[#22C55E]/15 text-[#4ade80]'
      : badgeTone === 'danger'
        ? 'border-[#EF4444]/30 bg-[#EF4444]/15 text-[#f87171]'
        : badgeTone === 'accent'
          ? 'border-[#6366F1]/30 bg-[var(--accent-soft)] text-[#a5b4fc]'
          : 'border-[var(--border)] bg-[var(--panel-soft)] text-[var(--text-secondary)]';

  return (
    <div className="rounded-[16px] border border-[var(--border)] bg-[var(--panel)] p-6">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[12px] font-medium text-[var(--text-secondary)]">{label}</span>
        <span className="text-[var(--muted)]">{icon}</span>
      </div>
      <div className="mt-4 flex items-end justify-between gap-2">
        <span className="text-2xl font-bold tracking-tight text-[var(--text)] sm:text-[32px] sm:leading-none">
          {value}
        </span>
        {badge ? (
          <span className={`rounded-md border px-2 py-0.5 text-[12px] font-medium ${toneClass}`}>
            {badge}
          </span>
        ) : null}
      </div>
    </div>
  );
}

export default function TasksBoard() {
  const { user, firebaseReady } = useAuth();
  const { companies, companyId, setCompanyId } = useActiveCompany(user);

  const [members, setMembers] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);
  const [showCancelled, setShowCancelled] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const [formState, setFormState] = useState({ open: false, mode: 'create', task: null });
  const [cancelState, setCancelState] = useState({ open: false, task: null });

  const [dragState, setDragState] = useState(null);
  const [hoverCol, setHoverCol] = useState(null);
  const dragRef = useRef(null);
  const boardScrollRef = useRef(null);

  const canManage = user?.role === 'admin' || user?.role === 'direktor';
  const isEmployee = user?.role === 'xodim';

  const notify = useCallback((message, tone = 'ok') => {
    setToast({ message, tone, id: Date.now() });
  }, []);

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

  const handleMove = useCallback(
    async (task, nextStatus) => {
      if (!task || task.status === nextStatus) return;
      const check = canMoveTask(user, task, nextStatus);
      if (!check.ok) {
        notify(check.reason, 'error');
        return;
      }
      try {
        await moveTaskStatus(task, nextStatus, user);
        const colLabel = TASK_COLUMNS.find((c) => c.key === nextStatus)?.label ?? nextStatus;
        notify(`"${task.title}" -> ${colLabel}`);
      } catch (err) {
        notify(err?.message || "Kartani ko'chirib bo'lmadi.", 'error');
      }
    },
    [user, notify]
  );

  const handleCardPointerDown = useCallback(
    (event, task) => {
      if (event.pointerType === 'mouse' && event.button !== 0) return;
      const check = canMoveTask(user, task, task.status === 'todo' ? 'doing' : 'review');
      if (!check.ok) {
        notify(check.reason, 'error');
        return;
      }

      const cardEl = event.currentTarget;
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
    [user, notify]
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
      const targetCol = current.hoverColumn;
      const draggedTask = current.task;

      dragRef.current = null;
      setDragState(null);
      setHoverCol(null);

      if (wasActive && !cancelled && targetCol && targetCol !== draggedTask.status) {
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
    () => activeTasks.filter((task) => task.status === 'doing' || task.status === 'review').length,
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
    const map = { todo: [], doing: [], review: [], done: [] };
    filteredTasks.forEach((task) => {
      const key = map[task.status] ? task.status : 'todo';
      map[key].push(task);
    });
    return map;
  }, [filteredTasks]);

  const cancelledTasks = useMemo(
    () => tasks.filter((task) => task.status === 'cancelled'),
    [tasks]
  );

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
      notify(`"${task.title}" yana Yangi ustuniga qaytarildi.`);
    } catch (err) {
      notify(err?.message || "Tiklab bo'lmadi.", 'error');
    }
  }

  return (
    <TasksLayout
      companies={companies}
      companyId={companyId}
      onCompanyChange={setCompanyId}
      firebaseReady={firebaseReady}
      overdueCount={overdueCount}
      searchValue={searchQuery}
      onSearchChange={setSearchQuery}
    >
      {/* Sarlavha qatori */}
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-[var(--text)] sm:text-[40px] sm:leading-[1.15]">
            Vazifalar doskasi
          </h1>
          <p className="mt-2 text-sm text-[var(--text-secondary)] sm:text-base">
            {isEmployee
              ? "O'zingizning kartalaringizni suring. \"Qabul qilindi\" ustunini faqat direktor tasdiqlaydi."
              : "Real-vaqt doska: kartani sichqoncha yoki barmoq bilan ustundan ustunga suring."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {cancelledTasks.length > 0 ? (
            <button
              type="button"
              onClick={() => setShowCancelled((prev) => !prev)}
              className={buttonClass('outline', 'px-3.5 py-2 text-xs sm:text-sm')}
            >
              Bekor ({cancelledTasks.length})
            </button>
          ) : null}
          <Link to="/vazifalar/royxat" className={buttonClass('outline', 'px-3.5 py-2 text-xs sm:text-sm')}>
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

      {/* KPI kartochkalar */}
      <div className="mb-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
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
              ? 'border-rose-500/35 bg-[#1b1114]/95 text-rose-300'
              : 'border-emerald-500/35 bg-[#0f1916]/95 text-emerald-300'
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
                className={`flex min-h-[26rem] w-[82vw] max-w-[320px] shrink-0 snap-start flex-col rounded-[16px] border p-4 transition md:w-auto md:max-w-none ${
                  isLockedDrop
                    ? 'border-[#EF4444]/70 bg-[#EF4444]/10 ring-2 ring-[#EF4444]/25'
                    : isOver
                      ? `border-[#6366F1] ${column.bgSoft} ring-2 ring-[#6366F1]/25`
                      : 'border-[var(--border)] bg-[var(--bg-secondary)]'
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
                        title="Faqat direktor yoki admin tasdiqlaydi"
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
                  <p className="mb-2.5 rounded-lg border border-rose-500/30 bg-rose-500/15 px-2.5 py-1.5 text-center text-xs font-semibold text-rose-300">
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
                      const canDrag =
                        canManage || (isEmployee && task.assigneeUid === user.uid && task.status !== 'done');
                      return (
                        <TaskCard
                          key={task.id}
                          task={task}
                          canDrag={canDrag}
                          canEdit={canManage}
                          canCancel={canManage}
                          isDragging={dragState?.task?.id === task.id}
                          isEmployee={isEmployee}
                          onPointerDown={(e) => handleCardPointerDown(e, task)}
                          onEdit={(t) => setFormState({ open: true, mode: 'edit', task: t })}
                          onCancel={(t) => setCancelState({ open: true, task: t })}
                          onQuickMove={handleMove}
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
                  <span className="shrink-0 rounded-md border border-rose-500/30 bg-rose-500/15 px-2 py-0.5 text-[10px] font-bold text-rose-400">
                    Bekor
                  </span>
                </div>
                <p className="mt-1 text-xs text-[var(--muted)]">
                  Mas'ul: {task.assigneeName || 'Biriktirilmagan'}
                </p>
                <p className="mt-2 rounded-lg border border-rose-500/20 bg-rose-500/10 px-2.5 py-1.5 text-xs text-rose-300">
                  <strong>Sabab:</strong> {task.cancelReason || "Ko'rsatilmagan"}
                </p>
                {canManage ? (
                  <button
                    type="button"
                    onClick={() => handleRestore(task)}
                    className="mt-2.5 text-xs font-semibold text-[#a5b4fc] hover:underline"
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

      <CancelTaskModal
        open={cancelState.open}
        task={cancelState.task}
        onClose={() => setCancelState({ open: false, task: null })}
        onConfirm={handleCancelConfirm}
      />
    </TasksLayout>
  );
}
