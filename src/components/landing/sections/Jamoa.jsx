// Ismatilla: landing bloki, Jamoa
import { Avatar } from '../../ui.jsx';

const TEAM = [
  ['Muzaffar', 'Timlid. Sayt karkasi, kirish va rollar'],
  ['Muhammadsoli', 'Vazifalar doskasi va shablonlar'],
  ['Azizbek', 'Vazifa ichi va topshirish'],
  ['Asadbek', 'Mening kunim va ish vaqtlari'],
  ['Ibrohim', 'Jamoa va QR bilan kirish'],
  ['Mubina', 'Obuna va maqsadlar'],
  ['Kamronbek', 'Reyting va rahmat'],
  ['Ismatilla', 'Direktor paneli va katta ekran'],
];

export default function Jamoa() {
  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {TEAM.map(([name, part]) => (
        <li key={name} className="flex items-start gap-3 rounded-2xl border border-[var(--border)] bg-[var(--panel)] p-5">
          <Avatar name={name} />
          <div className="min-w-0">
            <p className="font-semibold">{name}</p>
            <p className="mt-0.5 text-sm text-[var(--muted)]">{part}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}
