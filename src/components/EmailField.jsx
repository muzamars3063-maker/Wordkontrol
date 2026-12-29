import { emailProblem } from '../lib/email.js';
import { Field } from './ui.jsx';

// checked: tekshiruvdan keyin true. Xatoni aniq aytadi va to'g'ri variantni taklif qiladi.
export default function EmailField({ id, value, onValue, checked, ...props }) {
  const problem = checked ? emailProblem(value) : null;
  return (
    <div>
      {/* type="email" emas: brauzer yozilganini o'zgartirib yubormasin. */}
      <Field
        id={id}
        label="Email"
        type="text"
        inputMode="email"
        autoCapitalize="none"
        spellCheck={false}
        value={value}
        onChange={(event) => onValue(event.target.value)}
        error={problem?.text}
        {...props}
      />
      {problem?.suggestion ? (
        <button
          type="button"
          onClick={() => onValue(problem.suggestion)}
          className="mt-2 w-full break-all rounded-[10px] border border-[var(--border)] bg-[var(--panel-soft)] px-3 py-2.5 text-left text-sm transition hover:border-[var(--accent)]"
        >
          Shunday yozilsin: <b>{problem.suggestion}</b>
        </button>
      ) : null}
    </div>
  );
}
