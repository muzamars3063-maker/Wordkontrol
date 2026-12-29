// Kamronbek: landing bloki, Savol-javob
import { ChevronDown } from 'lucide-react';

const QUESTIONS = [
  ['Wordkontrol nima?', "Kichik jamoa uchun ish tizimi. Direktor vazifa beradi, xodim uni tugatadi, direktor yoki rahbar tasdiqlaydi va xodimga ball yoziladi."],
  ['Necha pul turadi?', "5 kishigacha bepul. Jamoa kattaroq bo'lsa, Pro tarif har odamga oyiga 15 000 so'm."],
  ['Xodimni qanday qo‘shaman?', "Direktor panelida “Odam qo'shish” ni bosing: ism, email va parol yozing. Xodim shu email va parol bilan kiradi."],
  ['Ball qanday yoziladi?', "Vazifa tasdiqlanganda. Vaqtida topshirilsa ball qo'shiladi, kechiksa kamayadi. Hamkasbi rahmat aytsa ham ball yoziladi."],
  ['Kamera nima uchun yoqiladi?', "Xodim ishni boshlaganda yoqiladi va yakunlaganda o'chadi, tanaffusda yozmaydi. Ovoz yozilmaydi. Videoni direktor, rahbar va admin ko'radi."],
  ['Telefonda ishlaydimi?', "Ha. Sayt telefon brauzerida ochiladi, dastur o'rnatish shart emas."],
];

export default function SavolJavob() {
  return (
    <div className="max-w-3xl">
      {QUESTIONS.map(([question, answer]) => (
        <details key={question} className="group border-t border-[var(--border)] last:border-b">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-base font-semibold transition hover:text-[var(--muted)] [&::-webkit-details-marker]:hidden">
            {question}
            <ChevronDown size={18} aria-hidden="true" className="shrink-0 text-[var(--muted)] transition group-open:rotate-180" />
          </summary>
          <p className="pb-5 pr-8 leading-relaxed text-[var(--muted)]">{answer}</p>
        </details>
      ))}
    </div>
  );
}
