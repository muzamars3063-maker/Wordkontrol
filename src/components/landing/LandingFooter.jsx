import { Link } from 'react-router-dom';
import { Brand } from '../ui.jsx';

const PAGE_LINKS = [
  { href: '#muammo-va-yechim', label: 'Muammo va yechim' },
  { href: '#qanday-ishlaydi', label: 'Qanday ishlaydi' },
  { href: '#tariflar', label: 'Tariflar' },
  { href: '#savol-javob', label: 'Savol-javob' },
];

const TEAM = [
  'Muzaffar — timlid, kirish va karkas',
  'Muhammadsoli — vazifalar doskasi',
  'Azizbek — vazifa ichi va topshirish',
  'Asadbek — mening kunim',
  'Ibrohim — jamoa va QR kirish',
  'Mubina — obuna va maqsadlar',
  'Kamronbek — reyting va rahmat',
  'Ismatilla — direktor paneli',
];

// Sahifaning pastki qismi.
export default function LandingFooter() {
  return (
    <footer className="border-t border-[var(--border)] bg-[var(--panel)]">
      <div className="mx-auto grid w-full max-w-[1280px] gap-8 px-4 py-12 sm:grid-cols-2 sm:px-8 lg:grid-cols-4">
        <div>
          <Brand />
          <p className="mt-3 max-w-xs text-sm leading-relaxed text-[var(--muted)]">
            Kafedra jamoalari uchun sodda ish boshqaruvi: vazifalar, ish vaqti, reyting va obuna bitta joyda.
          </p>
        </div>

        <div>
          <h3 className="text-sm font-bold">Sahifa</h3>
          <ul className="mt-3 flex flex-col gap-2 text-sm text-[var(--muted)]">
            {PAGE_LINKS.map((item) => (
              <li key={item.href}>
                <a href={item.href} className="transition hover:text-[var(--accent)]">
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-bold">Boshlash</h3>
          <ul className="mt-3 flex flex-col gap-2 text-sm text-[var(--muted)]">
            <li>
              <Link to="/kompaniya-ochish" className="transition hover:text-[var(--accent)]">
                Kompaniya ochish
              </Link>
            </li>
            <li>
              <Link to="/kirish" className="transition hover:text-[var(--accent)]">
                Kirish
              </Link>
            </li>
            <li>
              <Link to="/parolni-tiklash" className="transition hover:text-[var(--accent)]">
                Parolni tiklash
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-bold">Jamoa</h3>
          <ul className="mt-3 flex flex-col gap-2 text-xs leading-relaxed text-[var(--muted)]">
            {TEAM.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      </div>

      <div className="border-t border-[var(--border)] px-5 py-5 text-center text-xs text-[var(--muted)]">
        © 2026 birga · Kafedra jamoasi loyihasi
      </div>
    </footer>
  );
}
