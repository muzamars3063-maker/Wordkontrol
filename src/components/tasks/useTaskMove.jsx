import { useCallback, useState } from 'react';
import CancelTaskModal from './CancelTaskModal.jsx';
import { STATUS_LABELS, canMoveTask, columnOf, moveTask } from '../../lib/tasks.js';

const NOTE_TEXTS = {
  submit: {
    title: 'Vazifani topshirish',
    about: 'vazifasi tekshiruvga yuboriladi.',
    label: 'Nima qildingiz?',
    placeholder: 'Masalan: Narxlar yangilandi, kassada ham tekshirdim',
    empty: 'Nima qilganingizni yozing.',
    confirm: 'Topshirish',
  },
  return: {
    title: 'Vazifani qaytarish',
    about: 'vazifasi xodimga qaytariladi.',
    label: 'Qaytarish sababi',
    placeholder: 'Masalan: Ikkita narx eski qolgan',
    empty: 'Qaytarish sababini yozing.',
    confirm: 'Qaytarish',
    danger: true,
  },
};

// Kartani ko'chirish: doska va ro'yxat uchun bitta. Topshirish va qaytarishda izoh so'raydi.
export function useTaskMove(user, notify) {
  const [pending, setPending] = useState(null);

  const run = useCallback(
    async (task, next, note) => {
      const points = await moveTask(task, next, user, note);
      notify(typeof points === 'number' ? `"${task.title}" qabul qilindi: ${points} ball` : `"${task.title}": ${STATUS_LABELS[next]}`);
    },
    [user, notify]
  );

  const move = useCallback(
    async (task, next) => {
      if (columnOf(task) === next) return;
      const check = canMoveTask(user, task, next);
      if (!check.ok) {
        notify(check.reason, 'error');
        return;
      }
      if (NOTE_TEXTS[check.step]) {
        setPending({ task, next, text: NOTE_TEXTS[check.step] });
        return;
      }
      try {
        await run(task, next);
      } catch (error) {
        notify(error?.message || "Kartani ko'chirib bo'lmadi.", 'error');
      }
    },
    [user, notify, run]
  );

  const noteModal = (
    <CancelTaskModal
      open={Boolean(pending)}
      task={pending?.task}
      text={pending?.text}
      onClose={() => setPending(null)}
      onConfirm={(task, note) => run(task, pending.next, note)}
    />
  );

  return { move, noteModal };
}
