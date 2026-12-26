import { Link } from 'react-router-dom';
import LandingHeader from '../../components/landing/LandingHeader.jsx';
import LandingFooter from '../../components/landing/LandingFooter.jsx';
import MobileNav from '../../components/landing/MobileNav.jsx';
import { Brand, SectionShell, buttonClass } from '../../components/ui.jsx';
import MuammoYechim from '../../components/landing/sections/MuammoYechim.jsx';
import QandayIshlaydi from '../../components/landing/sections/QandayIshlaydi.jsx';
import KimlarUchun from '../../components/landing/sections/KimlarUchun.jsx';
import Telefonda from '../../components/landing/sections/Telefonda.jsx';
import Tariflar from '../../components/landing/sections/Tariflar.jsx';
import SavolJavob from '../../components/landing/sections/SavolJavob.jsx';
import Jamoa from '../../components/landing/sections/Jamoa.jsx';

// Landing bloklari. Har bir blokning egasi alohida komponent qilib yozgan.
const BLOCKS = [
  { id: 'muammo-va-yechim', eyebrow: 'Muammo va yechim', title: 'Nima uchun kerak?', owner: 'Azizbek', Component: MuammoYechim },
  { id: 'qanday-ishlaydi', eyebrow: 'Qanday ishlaydi', title: 'Uch qadamda ishga tushadi', owner: 'Muhammadsoli', Component: QandayIshlaydi },
  { id: 'kimlar-uchun', eyebrow: 'Kimlar uchun', title: 'Kafedra jamoalari uchun', owner: 'Asadbek', Component: KimlarUchun },
  { id: 'telefonda', eyebrow: 'Telefonda', title: 'Telefoningizda ham qulay', owner: 'Ibrohim', Component: Telefonda },
  { id: 'tariflar', eyebrow: 'Tariflar', title: 'Obuna va narxlar', owner: 'Mubina', Component: Tariflar },
  { id: 'savol-javob', eyebrow: 'Savol-javob', title: "Ko'p so'raladigan savollar", owner: 'Kamronbek', Component: SavolJavob },
  { id: 'jamoa', eyebrow: 'Jamoa', title: 'Loyiha jamoasi', owner: 'Ismatilla', Component: Jamoa },
];

function HeroPreview() {
  const menu = ['Umumiy holat', 'Shablonlar', 'Barcha vazifalar', 'Ish vaqtlari'];

  return (
    <div className="relative mx-auto w-full max-w-sm">
      <div className="rounded-3xl bg-[var(--accent)] p-6 text-[var(--on-accent)] shadow-xl">
        <Brand className="!text-[var(--on-accent)]" />
        <p className="mt-3 text-xl font-bold leading-snug">Jamoangiz ishi bir joyda.</p>
        <p className="mt-1 text-sm opacity-80">Kim nima qilayapti, telefoningizda ko'rinadi.</p>
        <span className="mt-4 inline-flex rounded-full bg-white/90 px-4 py-1.5 text-sm font-semibold text-[var(--accent)]">
          Kompaniya ochish
        </span>
      </div>

      <div className="mt-3 rounded-3xl border border-[var(--border)] bg-[var(--panel)] p-4 shadow-sm">
        <div className="flex items-center justify-between text-xs">
          <Brand className="!text-base" />
          <span className="rounded-full bg-[var(--accent-soft)] px-2 py-0.5 font-semibold text-[var(--accent)]">
            Admin
          </span>
        </div>
        <ul className="mt-3 divide-y divide-[var(--border)] text-sm">
          {menu.map((item, index) => (
            <li key={item} className="flex items-center gap-2.5 py-2">
              <span className="grid h-6 w-6 place-items-center rounded-full bg-[var(--accent-soft)] text-[11px] font-bold text-[var(--accent)]">
                {item[0]}
              </span>
              <span>{item}</span>
              {index === 0 ? <span className="ml-auto text-xs text-[var(--muted)]">Muzaffar</span> : null}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function Hero() {
  return (
    <section className="relative overflow-hidden">
      <div className="mx-auto grid w-full max-w-6xl gap-10 px-5 pb-16 pt-10 sm:pt-16 lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:pb-24">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full bg-[var(--accent-soft)] px-3 py-1 text-xs font-semibold text-[var(--accent)]">
            Kafedra jamoasi loyihasi
          </span>
          <h1 className="mt-5 text-4xl font-extrabold leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl">
            Kafedagi hamma ish <span className="text-[var(--accent)]">bir joyda</span>
          </h1>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-[var(--muted)] sm:text-lg">
            Kim nima qilayapti, telefoningizda ko'rinadi. Vazifalar, ish vaqti, reyting va obuna — bitta sodda panelda.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link to="/kompaniya-ochish" className={buttonClass('primary')}>
              Kompaniya ochish
            </Link>
            <Link to="/kirish" className={buttonClass('outline')}>
              Kirish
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

      {BLOCKS.map(({ id, eyebrow, title, owner, Component }) => (
        <SectionShell key={id} id={id} eyebrow={eyebrow} title={title} owner={owner}>
          <Component />
        </SectionShell>
      ))}

      <LandingFooter />
      <MobileNav />
    </div>
  );
}
