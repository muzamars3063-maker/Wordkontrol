import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { buttonClass } from '../ui.jsx';

const STEPS = [
  {
    key: 'todo',
    number: '01',
    title: 'Yangi',
    dot: '#8c8ca1',
    desc: "Direktor vazifa ochadi: kimga, muddat va daraja belgilanadi.",
    badge: 'Yangi vazifa',
    hint: 'Aziza · 10 ball',
  },
  {
    key: 'doing',
    number: '02',
    title: 'Ishda',
    dot: '#635bff',
    desc: "Xodim kartani barmoq yoki sichqoncha bilan \"Ishda\" ustuniga suradi.",
    badge: 'Bajarilmoqda',
    hint: "Boshqa ekranda ham ko'chdi",
  },
  {
    key: 'review',
    number: '03',
    title: 'Tekshiruvda',
    dot: '#f59e0b',
    desc: "Ish tugagach karta tekshiruvga yuboriladi. Xodim uni o'zi yopa olmaydi.",
    badge: 'Kutilmoqda',
    hint: 'Direktor tekshirmoqda',
  },
  {
    key: 'done',
    number: '04',
    title: 'Qabul qilindi',
    dot: '#10b981',
    desc: "Direktor tasdiqlaydi — vazifa yakunlanadi va ball darhol yoziladi.",
    badge: 'Tasdiqlandi',
    hint: "+10 ball qo'shildi",
  },
];

// Landing "Qanday ishlaydi" bloki (Muhammadsoli): to'rt qadam, karta ustundan ustunga ko'chadi.
export default function HowItWorks() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return undefined;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % STEPS.length);
    }, 2400);
    return () => clearInterval(timer);
  }, [paused]);

  const activeStep = STEPS[activeIndex];

  return (
    <div
      className="flex flex-col gap-6"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {/* 4 qadam tugmalari */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {STEPS.map((step, index) => {
          const active = index === activeIndex;
          return (
            <button
              key={step.key}
              type="button"
              onClick={() => setActiveIndex(index)}
              className={`rounded-xl border p-4 text-left transition ${
                active
                  ? 'border-[var(--accent)] bg-[var(--panel)] shadow-[0_0_24px_rgba(99,91,255,0.18)] ring-1 ring-[var(--accent)]/40'
                  : 'border-[var(--border)] bg-[var(--panel)]/60 hover:border-[var(--accent)]/45'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-extrabold tracking-widest text-[#9a95ff]">
                  {step.number}
                </span>
                <span
                  aria-hidden="true"
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: step.dot }}
                />
              </div>
              <h3 className="mt-2 text-base font-extrabold text-[var(--text)]">{step.title}</h3>
              <p className="mt-1 text-xs leading-relaxed text-[var(--muted)]">{step.desc}</p>
            </button>
          );
        })}
      </div>

      {/* Animatsiyali doska preview — karta ustundan ustunga ko'chadi */}
      <div className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--panel)] p-4 sm:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-[var(--muted)]">
            <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
            Jonli namuna: karta {activeIndex + 1}-ustunda — <strong className="text-[var(--text)]">{activeStep.title}</strong>
          </div>
          <Link to="/vazifalar" className={buttonClass('soft', 'px-4 py-1.5 text-xs')}>
            Doskani sinab ko'rish →
          </Link>
        </div>

        <div className="relative">
          {/* Desktop 4 ustunli trek */}
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {STEPS.map((step, index) => (
              <div
                key={step.key}
                className={`flex min-h-[155px] flex-col rounded-xl border p-3 transition-colors duration-300 ${
                  index === activeIndex
                    ? 'border-[var(--accent)]/60 bg-[var(--bg)]'
                    : 'border-[var(--border)] bg-[var(--bg)]/50'
                }`}
              >
                <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[var(--text)]">
                  <span
                    aria-hidden="true"
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: step.dot }}
                  />
                  {step.title}
                </div>

                <div className="relative mt-3 flex flex-1 items-center justify-center rounded-lg border border-dashed border-[var(--border)] p-2">
                  {index === activeIndex ? (
                    <div
                      className={`w-full rounded-lg border border-[var(--accent)] bg-[#14141f] p-3 shadow-[0_12px_30px_rgba(99,91,255,0.22)] transition-all duration-500 ${
                        activeIndex === 1 || activeIndex === 2 ? 'rotate-[2deg]' : 'rotate-0'
                      }`}
                    >
                      <span className="inline-flex rounded-md border border-[var(--accent)]/30 bg-[var(--accent-soft)] px-2 py-0.5 text-[10px] font-bold text-[#b4b0ff]">
                        {step.badge}
                      </span>
                      <p className="mt-1.5 text-sm font-extrabold leading-snug text-[var(--text)]">
                        Instagram uchun 5 ta rasm
                      </p>
                      <p className="mt-1 text-[11px] font-medium text-[var(--muted)]">{step.hint}</p>
                    </div>
                  ) : (
                    <span className="text-[11px] text-[var(--muted)]/60">
                      {index < activeIndex ? 'O\'tdi ✓' : 'Keyingi'}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Pastdagi progress indikator */}
          <div className="mt-4 flex items-center justify-center gap-2">
            {STEPS.map((step, index) => (
              <button
                key={step.key}
                type="button"
                aria-label={`${step.title} bosqichiga o'tish`}
                onClick={() => setActiveIndex(index)}
                className={`h-2 rounded-full transition-all duration-300 ${
                  index === activeIndex
                    ? 'w-8 bg-[var(--accent)]'
                    : 'w-2 bg-[var(--border)] hover:bg-[var(--muted)]'
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
