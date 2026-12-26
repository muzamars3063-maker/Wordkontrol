// Ismatilla — "Jamoa" landing bloki.

const TEAM = [
  { name: 'Muzaffar', role: 'Timlid · Kirish va karkas', part: 'Rollar, himoya, admin umumiy holat' },
  { name: 'Muhammadsoli', role: 'Vazifalar doskasi', part: 'Kartani surish, jonli yangilanish' },
  { name: 'Azizbek', role: 'Vazifa ichi va topshirish', part: 'Holat qoidasi va ball' },
  { name: 'Asadbek', role: 'Mening kunim', part: "Yo'qolmaydigan taymer" },
  { name: 'Ibrohim', role: 'Jamoa', part: 'QR orqali parolsiz kirish' },
  { name: 'Mubina', role: 'Obuna va maqsadlar', part: 'Tarif cheklovi' },
  { name: 'Kamronbek', role: 'Reyting va rahmat', part: "Jonli o'rin va ball tarixi" },
  { name: 'Ismatilla', role: 'Direktor paneli', part: 'Jonli grafiklar va katta ekran' },
];

export default function Jamoa() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {TEAM.map((member, index) => (
        <div
          key={member.name}
          className={`rounded-2xl border p-4 shadow-sm ${
            index === 0
              ? 'border-[var(--accent)] bg-[var(--panel)]'
              : 'border-[var(--border)] bg-[var(--panel)]'
          }`}
        >
          <div className="flex items-center gap-3">
            <span
              aria-hidden="true"
              className={`grid h-10 w-10 place-items-center rounded-full text-base font-bold ${
                index === 0
                  ? 'bg-[var(--accent)] text-[var(--on-accent)]'
                  : 'bg-[var(--accent-soft)] text-[var(--accent)]'
              }`}
            >
              {member.name[0]}
            </span>
            <div>
              <p className="text-sm font-bold">{member.name}</p>
              <p className="text-xs text-[var(--muted)]">{member.role}</p>
            </div>
          </div>
          <p className="mt-3 text-xs leading-relaxed text-[var(--muted)]">{member.part}</p>
        </div>
      ))}
    </div>
  );
}
