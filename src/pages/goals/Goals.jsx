// Maqsadlar sahifasi (bo'lim egasi: Mubina). Hamma kompaniya a'zosi ko'radi, direktor yangi maqsad ochadi.
import { useEffect, useState } from 'react';
import Progress from '../../components/Progress.jsx';
import { Button } from '../../components/ui.jsx';
import { useAuth } from '../../lib/auth.jsx';
import { createGoal, goalProgress, subscribeGoals, todayInTashkent } from '../../lib/goals.js';
import GoalForm from './GoalForm.jsx';

function Message({ children }) {
  return <p className="p-8 text-center text-sm text-[var(--muted)]">{children}</p>;
}

function GoalCard({ goal, tasks }) {
  const { done, total, percent } = goalProgress(goal.id, tasks);
  const overdue = goal.deadline < todayInTashkent() && percent < 100;
  const day = String(goal.deadline).split('-').reverse().join('.');

  return (
    <li className="rounded-2xl border border-[var(--border)] bg-[var(--panel)] p-5">
      <Progress value={percent} label={goal.title} />
      <p className="mt-3 break-words text-sm text-[var(--muted)]">
        {goal.ownerName ? `Mas'ul: ${goal.ownerName} · ` : ''}Muddat: {day}
      </p>
      <div className="mt-2 flex flex-wrap items-center gap-2 text-sm">
        <span>{total ? `${done} / ${total} vazifa qabul qilindi` : "Hali vazifa bog'lanmagan"}</span>
        {overdue ? (
          <span className="rounded-full bg-[var(--accent-soft)] px-2.5 py-0.5 text-xs font-bold text-[var(--danger)]">Muddati o'tgan</span>
        ) : null}
      </div>
    </li>
  );
}

export default function Goals() {
  const { user } = useAuth();
  const canManage = user?.role === 'direktor';
  const [view, setView] = useState({ status: 'loading', data: null });
  const [formOpen, setFormOpen] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    setView({ status: 'loading', data: null });
    // Sahifa yopilganda kuzatuv to'xtaydi.
    return subscribeGoals(
      { companyId: user?.companyId, canManage },
      (data) => setView({ status: data ? 'ready' : 'empty', data }),
      () => setView({ status: 'error', data: null })
    );
  }, [user?.companyId, canManage, attempt]);

  if (view.status === 'loading') return <Message>Yuklanmoqda...</Message>;
  if (view.status === 'empty') return <Message>Kompaniya topilmadi.</Message>;
  if (view.status === 'error') {
    return (
      <div className="p-8 text-center">
        <p role="alert" className="mb-4 text-sm text-[var(--danger)]">Maqsadlarni yuklab bo'lmadi.</p>
        <Button variant="outline" onClick={() => setAttempt((value) => value + 1)}>Qayta urinish</Button>
      </div>
    );
  }

  const { company, goals, tasks, members } = view.data;
  const stopped = company.active === false;

  async function handleCreate(values) {
    await createGoal({ ...values, companyId: user.companyId }, members);
    // Ro'yxat jonli kuzatuv orqali o'zi yangilanadi.
    setFormOpen(false);
  }

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-5 px-5 py-8">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Maqsadlar</h1>
        {canManage && !stopped && !formOpen ? <Button onClick={() => setFormOpen(true)}>Yangi maqsad</Button> : null}
      </header>

      {stopped ? (
        <p role="alert" className="rounded-xl bg-[var(--accent-soft)] p-4 text-sm font-medium">
          Kompaniya to'xtatilgan. Ma'lumotlarni faqat ko'rish mumkin.
        </p>
      ) : null}
      {canManage && formOpen && !stopped ? <GoalForm members={members} onSubmit={handleCreate} onCancel={() => setFormOpen(false)} /> : null}

      {goals.length === 0 ? (
        <Message>Hali maqsad yo'q.</Message>
      ) : (
        <ul className="flex flex-col gap-3">
          {goals.map((goal) => (
            <GoalCard key={goal.id} goal={goal} tasks={tasks} />
          ))}
        </ul>
      )}
    </div>
  );
}
