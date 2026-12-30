// Azizbek: landing bloki, Muammo va yechim
import { Check, X } from 'lucide-react';

const PAIRS = [
  ["Vazifa chatda yo'qoladi, kim nima qilishi esdan chiqadi.", "Hamma vazifa bitta doskada: kimda, qaysi bosqichda, muddati qachon."],
  ["Kim qancha ishlaganini hech kim aniq bilmaydi.", "Taymer ish va tanaffusni o'zi yozadi, direktor kun bo'yicha ko'radi."],
  ["Ish bitdimi yoki yo'qmi, har safar so'rash kerak.", "Xodim “Tugatish”ni bosadi, direktor tasdiqlaydi yoki qaytaradi."],
  ["Yaxshi ishlagan odam ko'rinmay qoladi.", "Tasdiqlangan ish uchun ball yoziladi va reytingda ko'rinadi."],
];

export default function MuammoYechim() {
  return (
    <ul className="grid gap-5 md:grid-cols-2">
      {PAIRS.map(([problem, solution]) => (
        <li key={problem} className="space-y-4 rounded-2xl border border-[var(--border)] bg-[var(--panel)] p-6">
          <p className="flex gap-3 text-[var(--muted)]">
            <X size={20} aria-label="Muammo:" className="mt-0.5 shrink-0 text-[var(--danger)]" />
            {problem}
          </p>
          <p className="flex gap-3 font-medium">
            <Check size={20} aria-label="Yechim:" className="mt-0.5 shrink-0 text-[var(--ok)]" />
            {solution}
          </p>
        </li>
      ))}
    </ul>
  );
}
