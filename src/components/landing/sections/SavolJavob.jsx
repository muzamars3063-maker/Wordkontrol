// Kamronbek — "Savol-javob" landing bloki.

const QUESTIONS = [
  {
    q: "Kompaniya ochish pullikmi?",
    a: "Yo'q. 5 kishigacha bo'lgan jamoa uchun hamma narsa bepul. 6-kishidan boshlab Pro tarif kerak bo'ladi.",
  },
  {
    q: "Xodimlar qanday qo'shiladi?",
    a: "Direktor ularni panel orqali qo'shadi yoki QR kod beradi. QR kod orqali xodim parolsiz kiradi.",
  },
  {
    q: "Ballar qanday hisoblanadi?",
    a: "Har vazifaning o'z balli bor. Muddatida bajarilsa bonus qo'shiladi, kechiksa jarima yechiladi. Hammasi ball tarixida saqlanadi.",
  },
  {
    q: "Telefonda ishlaydimi?",
    a: "Ha. Sahifa telefonga moslashgan, menyu pastda turadi, doska tugmalar orqali ham boshqariladi.",
  },
  {
    q: "To'lov qanday amalga oshadi?",
    a: "Hozircha to'lov sinov rejimida ishlaydi. Haqiqiy pul olinmaydi; kelajakda Payme yoki Click ulanadi.",
  },
];

export default function SavolJavob() {
  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-3">
      {QUESTIONS.map((item) => (
        <details
          key={item.q}
          className="group rounded-2xl border border-[var(--border)] bg-[var(--panel)] p-4 shadow-sm"
        >
          <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-sm font-semibold">
            {item.q}
            <span
              aria-hidden="true"
              className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-[var(--accent-soft)] text-[var(--accent)] transition group-open:rotate-45"
            >
              +
            </span>
          </summary>
          <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">{item.a}</p>
        </details>
      ))}
    </div>
  );
}
