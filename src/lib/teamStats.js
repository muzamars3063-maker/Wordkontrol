// Direktor paneli va katta ekran sonlari. Ikkalasi shu yerdan oladi, shuning uchun doim bir xil.
import { dateKey, phase, shift } from '../pages/time/time.js';

const DAYS = ['Ya', 'Du', 'Se', 'Ch', 'Pa', 'Ju', 'Sh'];
const closed = (task) => task.status === 'done' || task.status === 'cancelled';
export const clock = (time) => new Date(time).toTimeString().slice(0, 5);

// Band: hozir "Ishda" turgan vazifasi bor odam.
export function teamStats({ users, tasks, sessions, workStart = '', now = Date.now() }) {
  const today = dateKey(new Date(now));
  const people = users
    .filter((item) => ['xodim', 'rahbar'].includes(item.role) && !item.blocked)
    .map((person) => {
      const own = tasks.filter((task) => task.assigneeUid === person.uid);
      const shifts = sessions.filter((item) => item.uid === person.uid).sort((a, b) => a.start - b.start);
      const first = shifts.find((item) => dateKey(new Date(item.start)) === today);
      const came = first ? clock(first.start) : '';
      const active = own.filter((task) => task.status === 'work').length;
      return {
        uid: person.uid,
        name: person.name,
        done: own.filter((task) => task.status === 'done').length,
        active,
        busy: active > 0,
        mode: phase(shifts, now),
        came,
        late: Boolean(workStart && came && came > workStart),
      };
    })
    .sort((a, b) => Number(b.busy) - Number(a.busy) || a.name.localeCompare(b.name));
  const busy = people.filter((item) => item.busy).length;
  return {
    people,
    busy,
    free: people.length - busy,
    total: tasks.filter((task) => task.status !== 'cancelled').length,
    accepted: tasks.filter((task) => task.status === 'done').length,
    overdue: tasks.filter((task) => task.dueDate && !closed(task) && String(task.dueDate).slice(0, 10) < today).length,
  };
}

// Grafik: qabul qilingan vazifalar, 7 kun yoki 4 hafta bo'yicha.
export function doneBars(tasks, range, now = Date.now()) {
  const step = range === 'weeks' ? 7 : 1;
  const count = range === 'weeks' ? 4 : 7;
  const today = dateKey(new Date(now));
  const days = tasks.filter((task) => task.status === 'done' && task.completedAt).map((task) => dateKey(new Date(task.completedAt)));
  const short = (key) => `${key.slice(8)}.${key.slice(5, 7)}`;
  return Array.from({ length: count }, (_, index) => {
    const to = shift(today, -(count - 1 - index) * step);
    const from = shift(to, 1 - step);
    return {
      key: to,
      label: step === 1 ? DAYS[new Date(`${to}T12:00`).getDay()] : `${short(from)}–${short(to)}`,
      title: step === 1 ? short(to) : `${short(from)}–${short(to)}`,
      value: days.filter((day) => day >= from && day <= to).length,
      current: index === count - 1,
    };
  });
}
