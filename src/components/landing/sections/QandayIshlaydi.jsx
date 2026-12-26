// Muhammadsoli — "Qanday ishlaydi" landing bloki.

const STEPS = [
  {
    number: '01',
    title: 'Kompaniya oching',
    text: "Nomi, sohasi va direktor ismini kiriting. Bir daqiqada ish maydoni tayyor bo'ladi.",
  },
  {
    number: '02',
    title: "Xodimlarni qo'shing",
    text: "5 kishigacha bepul. Xodimlar QR kod orqali parolsiz qo'shilishi mumkin.",
  },
  {
    number: '03',
    title: 'Vazifa bering va kuzatib boring',
    text: "Doskaga vazifa qo'ying. Kimdir boshlaganda taymer yuradi, tugatganda ball yoziladi.",
  },
];

export default function QandayIshlaydi() {
  return (
    <div className="grid gap-4 md:grid-cols-3">
      {STEPS.map((step) => (
        <div key={step.number} className="rounded-2xl border border-[var(--border)] bg-[var(--panel)] p-5 shadow-sm">
          <span className="text-3xl font-extrabold text-[var(--accent)]">{step.number}</span>
          <h3 className="mt-3 text-base font-bold">{step.title}</h3>
          <p className="mt-1 text-sm leading-relaxed text-[var(--muted)]">{step.text}</p>
        </div>
      ))}
    </div>
  );
}
