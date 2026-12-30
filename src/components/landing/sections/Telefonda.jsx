// Ibrohim: landing bloki, Telefonda
import { Clock, ClipboardList, Star, Users } from 'lucide-react';

const POINTS = [
  ["O'rnatish shart emas", 'Sayt telefon brauzerida ochiladi.'],
  ['Menyu pastda', "Bosh barmoq bilan bir qo'lda ishlatsa bo'ladi."],
  ['Parolsiz kirish', 'Direktor bergan QR kodni skanerlab, ismingizni yozasiz.'],
  ["Taymer yo'qolmaydi", 'Sahifani yopib qayta ochsangiz ham vaqt davom etadi.'],
];
const MENU = [
  [Clock, 'Kunim'],
  [ClipboardList, 'Vazifalar'],
  [Users, 'Jamoa'],
  [Star, 'Reyting'],
];

export default function Telefonda() {
  return (
    <div className="grid items-center gap-12 lg:grid-cols-2">
      <dl className="space-y-6">
        {POINTS.map(([title, text]) => (
          <div key={title}>
            <dt className="text-lg font-semibold">{title}</dt>
            <dd className="mt-1 text-[var(--muted)]">{text}</dd>
          </div>
        ))}
      </dl>
      <div aria-hidden="true" className="mx-auto w-64 overflow-hidden rounded-[32px] border-4 border-[var(--border)] bg-[var(--bg)]">
        <div className="px-4 pb-5 pt-7">
          <p className="text-lg font-bold">Mening kunim</p>
          <div className="mt-4 rounded-2xl border border-[var(--border)] bg-[var(--panel)] py-6 text-center">
            <p className="text-xs text-[var(--muted)]">Ish davom etmoqda</p>
            <p className="mt-1 text-3xl font-bold tabular-nums">02:14:36</p>
          </div>
          {['Ombor hisobi', 'Menyu narxini yangilash'].map((title) => (
            <div key={title} className="mt-3 rounded-xl border border-[var(--border)] bg-[var(--panel)] p-3">
              <p className="text-sm font-medium">{title}</p>
              <p className="text-xs text-[var(--muted)]">Ishda · 10 ball</p>
            </div>
          ))}
        </div>
        <div className="flex border-t border-[var(--border)] bg-[var(--bg-2)] py-3">
          {MENU.map(([Icon, label], index) => (
            <span key={label} className={`flex flex-1 flex-col items-center gap-1 text-[10px] ${index ? 'text-[var(--faint)]' : ''}`}>
              <Icon size={18} />
              {label}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
