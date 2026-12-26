// Asadbek — "Kimlar uchun" landing bloki.

const GROUPS = [
  {
    title: 'Kafedra jamoalari',
    text: "O'quv loyihalari, amaliyot vazifalari va jamoa ishlarini bitta joyda yuritish uchun.",
  },
  {
    title: 'Kichik kompaniyalar',
    text: '5–20 kishilik jamoalar uchun sodda vazifa va vaqt hisobi.',
  },
  {
    title: 'O\'quv guruhlari',
    text: 'Ustoz va talabalar: topshiriq berish, bajarilishini kuzatish, reyting.',
  },
  {
    title: 'Frilanser jamoalari',
    text: "Masofadan ishlaydigan jamoalar uchun kim nima qilayotgani doim ko'rinadi.",
  },
];

export default function KimlarUchun() {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {GROUPS.map((group) => (
        <div key={group.title} className="rounded-2xl border border-[var(--border)] bg-[var(--panel)] p-5 shadow-sm">
          <h3 className="flex items-center gap-2 text-base font-bold">
            <span aria-hidden="true" className="h-2 w-2 rounded-full bg-[var(--accent)]" />
            {group.title}
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">{group.text}</p>
        </div>
      ))}
    </div>
  );
}
