// Azizbek — "Muammo va yechim" landing bloki.

const ITEMS = [
  {
    icon: '✕',
    tone: 'problem',
    title: 'Vazifa chatlarda yo\'qoladi',
    text: "Kim nima qilishini so'rashga to'g'ri keladi. Bajarilgan ish esa hech qayerda qayd etilmaydi.",
  },
  {
    icon: '✕',
    tone: 'problem',
    title: 'Ish vaqti hisoblanmaydi',
    text: 'Kim qancha vaqt sarflaganini bilish qiyin. Hisobot uchun alohida jadval yuritiladi.',
  },
  {
    icon: '✓',
    tone: 'solution',
    title: 'Bitta doska — hamma vazifa ko\'rinadi',
    text: "Vazifa kimda, qaysi bosqichda va qancha ball turgani darhol ko'rinadi.",
  },
  {
    icon: '✓',
    tone: 'solution',
    title: 'Vaqt, ball va reyting o\'zi yoziladi',
    text: "Taymer ish vaqtini, doska ballarni yozadi. Reyting esa jonli yangilanadi.",
  },
];

export default function MuammoYechim() {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {ITEMS.map((item) => {
        const isSolution = item.tone === 'solution';
        return (
          <div
            key={item.title}
            className={`rounded-2xl border p-5 shadow-sm ${
              isSolution
                ? 'border-[var(--border)] bg-[var(--panel)]'
                : 'border-[var(--border)] bg-[var(--panel-soft)]'
            }`}
          >
            <span
              aria-hidden="true"
              className={`inline-grid h-8 w-8 place-items-center rounded-full text-sm font-bold ${
                isSolution
                  ? 'bg-[var(--accent)] text-[var(--on-accent)]'
                  : 'bg-[var(--panel)] text-[var(--danger)]'
              }`}
            >
              {item.icon}
            </span>
            <h3 className="mt-3 text-base font-bold">{item.title}</h3>
            <p className="mt-1 text-sm leading-relaxed text-[var(--muted)]">{item.text}</p>
          </div>
        );
      })}
    </div>
  );
}
