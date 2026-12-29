import { Link } from 'react-router-dom';
import { Card, buttonClass } from '../ui.jsx';

const roles = [
  ['Direktorlar', 'Jamoa natijalarini kuzating va kechikayotgan vazifalarni vaqtida aniqlang.'],
  ['Xodimlar', 'Kunlik ish vaqtini hisoblang, tanaffus qiling va topshiriqlarni bajaring.'],
  ['Administratorlar', 'Xodimlarning ish vaqti va tanaffuslarini sana bo‘yicha tekshiring.'],
];

export default function KimlarUchun() {
  return (
    <div className="grid gap-5 md:grid-cols-3">
      {roles.map(([name, description], i) => (
        <Card key={name} className="flex flex-col gap-4 p-6 transition hover:border-[var(--accent)]">
          <span className="w-fit rounded-xl bg-[var(--accent-soft)] p-3 text-[var(--accent)]">
            <svg
              aria-hidden="true"
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            >
              <path
                d={
                  [
                    'M4 20V12M12 20V4M20 20V8',
                    'M22 12a10 10 0 1 1-20 0a10 10 0 1 1 20 0M12 6v6l4 3',
                    'M3 5h18M3 12h18M3 19h18M8 3v4M16 10v4M9 17v4',
                  ][i]
                }
              />
            </svg>
          </span>
          <h3 className="text-lg font-semibold">{name}</h3>
          <p className="mb-2 flex-1 text-[var(--text-secondary)]">{description}</p>
          <Link
            to={i === 0 ? '/kompaniya-ochish' : '/kirish'}
            className={buttonClass(i === 0 ? 'primary' : 'outline')}
          >
            {i === 0 ? 'Kompaniya ochish' : 'Tizimga kirish'}
          </Link>
        </Card>
      ))}
    </div>
  );
}
