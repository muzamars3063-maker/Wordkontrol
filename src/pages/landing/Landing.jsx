import KimlarUchun from '../../components/landing/KimlarUchun.jsx';
import { Link } from 'react-router-dom';
import LandingHeader from '../../components/landing/LandingHeader.jsx';
import LandingFooter from '../../components/landing/LandingFooter.jsx';
import MobileNav from '../../components/landing/MobileNav.jsx';
import HowItWorks from '../../components/landing/HowItWorks.jsx';
import { Brand, SectionShell, buttonClass } from '../../components/ui.jsx';

// Landing bloklari. Har bir blokning egasi alohida.
// Hozircha bu bloklar bo'sh; egalari o'z JSX fayllarini shu joyga qo'shadi.
const BLOCKS = [
  { id: 'muammo-va-yechim', eyebrow: 'Muammo va yechim', title: 'Nima uchun kerak?', owner: 'Azizbek' },
  { id: 'qanday-ishlaydi', eyebrow: 'Qanday ishlaydi', title: "To'rt qadamda ishlaydi", owner: 'Muhammadsoli' },
  { id: 'kimlar-uchun', eyebrow: 'Kimlar uchun', title: 'Kafedra jamoalari uchun' },
  { id: 'telefonda', eyebrow: 'Telefonda', title: 'Telefoningizda ham qulay', owner: 'Ibrohim' },
  { id: 'tariflar', eyebrow: 'Tariflar', title: 'Obuna va narxlar', owner: 'Mubina' },
  { id: 'savol-javob', eyebrow: 'Savol-javob', title: "Ko'p so'raladigan savollar", owner: 'Kamronbek' },
  { id: 'jamoa', eyebrow: 'Jamoa', title: 'Loyiha jamoasi', owner: 'Ismatilla' },
];

function HeroPreview() {
  const bars = [42, 58, 50, 72, 64, 88, 76];

  return (
    <div className="relative mx-auto w-full max-w-md">
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--panel)] p-5 shadow-[0_24px_60px_rgba(0,0,0,0.55)]">
        <div className="flex items-center justify-between border-b border-[var(--border)] pb-3">
          <Brand />
          <span className="rounded-md border border-emerald-500/25 bg-emerald-500/15 px-2 py-0.5 text-[11px] font-bold text-emerald-400">
            Jonli · 100%
          </span>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3">
          <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3.5">
            <p className="text-[11px] text-[var(--muted)]">Faol vazifalar</p>
            <div className="mt-2 flex items-end justify-between">
              <span className="text-2xl font-extrabold">48</span>
              <span className="rounded-full border border-emerald-500/25 bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold text-emerald-400">
                +12.4%
              </span>
            </div>
          </div>
          <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3.5">
            <p className="text-[11px] text-[var(--muted)]">Kechikkanlar</p>
            <div className="mt-2 flex items-end justify-between">
              <span className="text-2xl font-extrabold">2</span>
              <span className="rounded-full border border-rose-500/25 bg-rose-500/15 px-2 py-0.5 text-[10px] font-bold text-rose-400">
                Diqqat
              </span>
            </div>
          </div>
        </div>

        <div className="mt-3 rounded-[12px] border border-[var(--border)] bg-[var(--bg-secondary)] p-3.5">
          <div className="flex h-24 items-end gap-2">
            {bars.map((h, i) => (
              <div
                key={i}
                className="flex-1 rounded-t"
                style={{
                  height: `${h}%`,
                  background: i === 5 ? '#6366F1' : '#252547',
                  boxShadow: i === 5 ? '0 0 18px rgba(99,102,241,0.45)' : 'none',
                }}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function Hero() {
  return (
    <section className="relative overflow-hidden">
      <div className="mx-auto grid w-full max-w-[1280px] gap-10 px-4 pb-16 pt-12 sm:px-8 sm:pt-16 lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:pb-24">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full bg-[var(--accent-soft)] px-3 py-1 text-xs font-semibold text-[var(--accent)]">
            Kafedra jamoasi loyihasi
          </span>
          <h1 className="mt-5 text-4xl font-extrabold leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl">
            Kafedagi hamma ish <span className="text-[#818cf8]">bir joyda</span>
          </h1>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-[var(--muted)] sm:text-lg">
            Kim nima qilayapti, telefoningizda ko'rinadi. Vazifalar, ish vaqti, reyting va obuna — bitta sodda panelda.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link to="/kompaniya-ochish" className={buttonClass('primary')}>
              Kompaniya ochish
            </Link>
            <Link to="/vazifalar" className={buttonClass('outline')}>
              Vazifalar doskasi →
            </Link>
          </div>
          <p className="mt-8 text-sm text-[var(--muted)]">
            Jamoa rahbari: <span className="font-semibold text-[var(--text)]">Muzaffar</span> · Timlid
          </p>
        </div>

        <HeroPreview />
      </div>
    </section>
  );
}

export default function Landing() {
  return (
    <div className="min-h-screen bg-[var(--bg)] pb-20 md:pb-0">
      <LandingHeader />
      <Hero />

      {BLOCKS.map((block) => (
        <SectionShell
          key={block.id}
          id={block.id}
          eyebrow={block.eyebrow}
          title={block.title}
          owner={block.owner}
        >
          {block.id === 'qanday-ishlaydi' ? (
            <HowItWorks />
          ) : block.id === 'kimlar-uchun' ? (
            <KimlarUchun />
          ) : (
            <div className="rounded-2xl border border-dashed border-[var(--border)] bg-[var(--panel)] p-8 text-sm leading-relaxed text-[var(--muted)]">
              Bu blok hozircha bo'sh. Uni{' '}
              <strong className="text-[var(--text)]">{block.owner}</strong> to'ldiradi.
            </div>
          )}
        </SectionShell>
      ))}

      <LandingFooter />
      <MobileNav />
    </div>
  );
}
