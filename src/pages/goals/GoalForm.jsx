// Yangi maqsad formasi (bo'lim egasi: Mubina).
import { useRef, useState } from 'react';
import { Button, Field } from '../../components/ui.jsx';
import { TITLE_MAX, goalErrors, newGoalId, todayInTashkent } from '../../lib/goals.js';

export default function GoalForm({ members, onSubmit, onCancel }) {
  const [values, setValues] = useState({ title: '', ownerId: '', deadline: '' });
  const [touched, setTouched] = useState(false);
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);
  // Holat yangilanishidan tezroq ikkinchi bosishni to'xtatadi.
  const locked = useRef(false);
  const goalId = useRef(null);
  const errors = goalErrors(values, members);
  const shown = touched ? errors : {};
  const change = (key) => (event) => setValues((prev) => ({ ...prev, [key]: event.target.value }));

  async function handleSubmit(event) {
    event.preventDefault();
    setTouched(true);
    setError('');
    if (locked.current || Object.keys(errors).length) return;

    locked.current = true;
    setSending(true);
    try {
      goalId.current ??= newGoalId();
      await onSubmit({ ...values, id: goalId.current });
    } catch (problem) {
      setError(problem.message);
      locked.current = false;
      setSending(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4 rounded-2xl border border-[var(--border)] bg-[var(--panel)] p-5 sm:p-6">
      <h2 className="text-lg font-extrabold">Yangi maqsad</h2>
      <Field id="goal-title" label="Nomi" maxLength={TITLE_MAX} autoComplete="off" value={values.title} onChange={change('title')} error={shown.title} />

      <div className="grid gap-4 sm:grid-cols-2">
        {/* SelectField faqat matn variantlarni qabul qiladi, bu yerda esa qiymat uid bo'lishi kerak. */}
        <div className="flex flex-col gap-1.5">
          <label htmlFor="goal-owner" className="text-sm font-medium">Mas'ul</label>
          <select
            id="goal-owner"
            value={values.ownerId}
            onChange={change('ownerId')}
            className={`w-full rounded-xl border bg-[var(--panel)] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent-soft)] ${
              shown.ownerId ? 'border-[var(--danger)]' : 'border-[var(--border)]'
            }`}
          >
            <option value="">Tanlang</option>
            {members.map((member) => (
              <option key={member.uid} value={member.uid}>{member.name}</option>
            ))}
          </select>
          {shown.ownerId ? <p className="text-xs text-[var(--danger)]">{shown.ownerId}</p> : null}
        </div>
        <Field id="goal-deadline" label="Muddat" type="date" min={todayInTashkent()} value={values.deadline} onChange={change('deadline')} error={shown.deadline} />
      </div>

      {error ? <p role="alert" className="text-sm text-[var(--danger)]">{error}</p> : null}

      <div className="flex flex-wrap gap-3">
        <Button type="submit" disabled={sending}>{sending ? 'Saqlanmoqda...' : 'Saqlash'}</Button>
        <Button variant="outline" onClick={onCancel} disabled={sending}>Bekor qilish</Button>
      </div>
    </form>
  );
}
