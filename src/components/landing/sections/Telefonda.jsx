// Ibrohim — "Telefonda" landing bloki.

const POINTS = [
  'Menyu telefonda pastda turadi, bosh barmoq bilan qulay.',
  "Doskani barmoq bilan ham boshqarish mumkin: har kartada holat tugmalari bor.",
  "QR kod orqali parolsiz kirish: kodni skanerlash yetarli.",
  'Taymer sahifa yangilanganda ham yo\'qolmaydi.',
];

export default function Telefonda() {
  return (
    <div className="grid items-center gap-8 lg:grid-cols-[1fr_auto]">
      <ul className="flex flex-col gap-3">
        {POINTS.map((point) => (
          <li key={point} className="flex items-start gap-3 text-sm leading-relaxed">
            <span
              aria-hidden="true"
              className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-[var(--accent-soft)] text-[11px] font-bold text-[var(--accent)]"
            >
              ✓
            </span>
            <span>{point}</span>
          </li>
        ))}
      </ul>

      <div className="mx-auto w-52 rounded-[2rem] border-4 border-[var(--text)]/10 bg-[var(--panel)] p-3 shadow-lg">
        <div className="mx-auto mb-2 h-1 w-12 rounded-full bg-[var(--border)]" />
        <div className="rounded-2xl bg-[var(--accent)] p-3 text-[var(--on-accent)]">
          <p className="text-xs opacity-80">Mening kunim</p>
          <p className="mt-1 text-lg font-extrabold">02:14:36</p>
          <p className="text-[11px] opacity-80">Taymer ishlayapti</p>
        </div>
        <div className="mt-2 flex flex-col gap-2">
          {['Haftalik hisobot', 'Dizaynni yangilash'].map((title) => (
            <div key={title} className="rounded-xl border border-[var(--border)] p-2 text-xs">
              <p className="font-semibold">{title}</p>
              <p className="text-[var(--muted)]">Jarayonda · 10 ball</p>
            </div>
          ))}
        </div>
        <div className="mt-3 grid grid-cols-3 gap-1 border-t border-[var(--border)] pt-2 text-center text-[10px] text-[var(--muted)]">
          <span className="font-semibold text-[var(--accent)]">⌂ Bosh</span>
          <span>→ Kirish</span>
          <span>+ Ochish</span>
        </div>
      </div>
    </div>
  );
}
