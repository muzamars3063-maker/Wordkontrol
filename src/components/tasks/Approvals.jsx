import { useState } from 'react';
import { Button, Card } from '../ui.jsx';
import { taskActions } from '../../lib/points.js';
import TaskSheet, { approveTask } from './TaskSheet.jsx';

// Xodimlar tugatgan ishlar: direktor shu yerning o'zida tasdiqlaydi yoki bekor qiladi.
export default function Approvals({ tasks, user, onMessage }) {
  const [opened, setOpened] = useState(null);
  const [busyId, setBusyId] = useState('');
  const waiting = tasks.filter((task) => taskActions(task, user).review);

  async function approve(task) {
    setBusyId(task.id);
    try {
      const points = await approveTask(task, user);
      onMessage({ text: `"${task.title}" tasdiqlandi: ${points} ball.` });
    } catch (reason) {
      onMessage({ bad: true, text: reason?.message || "Tasdiqlab bo'lmadi. Qayta urinib ko'ring." });
    } finally {
      setBusyId('');
    }
  }

  if (!waiting.length) return null;
  return (
    <Card title={`Tasdiqlash kutilmoqda · ${waiting.length}`}>
      <ul>
        {waiting.map((task) => (
          <li key={task.id} className="flex flex-wrap items-center gap-3 border-t border-[var(--border)] py-4 first:border-t-0 first:pt-0 last:pb-0">
            <div className="min-w-0 flex-1 basis-48">
              <button type="button" className="break-words text-left font-semibold underline-offset-4 hover:underline" onClick={() => setOpened({ id: task.id })}>
                {task.title}
              </button>
              <p className="break-words text-sm text-[var(--muted)]">
                {task.assigneeName || '—'}: {task.submitNote || 'Ish tugadi'}
              </p>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" disabled={busyId === task.id} onClick={() => setOpened({ id: task.id, reject: true })}>
                Bekor qilish
              </Button>
              <Button disabled={busyId === task.id} onClick={() => approve(task)}>
                Tasdiqlash
              </Button>
            </div>
          </li>
        ))}
      </ul>
      <TaskSheet
        task={waiting.find((task) => task.id === opened?.id)}
        user={user}
        startRejecting={Boolean(opened?.reject)}
        onClose={() => setOpened(null)}
        onMessage={(text) => onMessage({ text })}
      />
    </Card>
  );
}
