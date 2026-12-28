import { Link } from 'react-router-dom';
import LandingHeader from '../../components/landing/LandingHeader.jsx';
import LandingFooter from '../../components/landing/LandingFooter.jsx';
import MobileNav from '../../components/landing/MobileNav.jsx';
import { Avatar, Badge, SectionShell, buttonClass } from '../../components/ui.jsx';
import Tariffs from './Tariffs.jsx';
import MuammoYechim from '../../components/landing/sections/MuammoYechim.jsx';
import QandayIshlaydi from '../../components/landing/sections/QandayIshlaydi.jsx';
import KimlarUchun from '../../components/landing/sections/KimlarUchun.jsx';
import Telefonda from '../../components/landing/sections/Telefonda.jsx';
import SavolJavob from '../../components/landing/sections/SavolJavob.jsx';
import Jamoa from '../../components/landing/sections/Jamoa.jsx';

// Landing bloklari. Har bir blokning egasi alohida komponent yozgan.
const BLOCKS = [
  { id: 'muammo-va-yechim', title: 'Nima uchun kerak?', Content: MuammoYechim },
  { id: 'qanday-ishlaydi', title: "Vazifaning to'rt qadami", Content: QandayIshlaydi },
  { id: 'kimlar-uchun', title: 'Kichik kompaniyalar uchun', Content: KimlarUchun },
  { id: 'telefonda', title: 'Telefoningizda ham qulay', Content: Telefonda },
  { id: 'tariflar', title: 'Obuna va narxlar', Content: Tariffs },
  { id: 'savol-javob', title: "Ko'p so'raladigan savollar", Content: SavolJavob },
  { id: 'jamoa', title: 'Loyiha jamoasi', Content: Jamoa },
];

const PREVIEW = [
  { title: 'Menyu narxini yangilash', who: 'Aziza', status: 'Yangi', tone: 'neutral' },
  { title: 'Yangi stollarni joylash', who: 'Bobur', status: 'Ishda', tone: 'accent' },
  { title: 'Instagram uchun 5 ta rasm', who: 'Lola', status: 'Qaytarildi', tone: 'danger' },
  { title: 'Ombor hisobi', who: 'Jasur', status: 'Qabul qilindi', tone: 'ok' },
];

function HeroPreview() {
  return (
    <div className="min-w-0 rounded-2xl border border-[var(--border)] bg-[var(--panel)] p-6">
      <div className="flex items-center justify-between gap-3">
        <p className="text-lg font-semibold">Bugungi vazifalar</p>
        <p className="text-xs text-[var(--faint)]">Kafe Bahor, namuna</p>
      </div>
      <ul className="mt-4 divide-y divide-[var(--border)]">
        {PREVIEW.map((item) => (
          <li key={item.title} className="flex items-center gap-3 py-3">
            <Avatar name={item.who} />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">{item.title}</p>
              <p className="text-xs text-[var(--faint)]">{item.who}</p>
            </div>
            <Badge tone={item.tone}>{item.status}</Badge>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Hero() {
  return (
    <section className="mx-auto grid w-full max-w-[1280px] grid-cols-1 items-center gap-12 px-4 py-16 sm:px-8 lg:grid-cols-2 lg:py-24">
      <div>
        <h1 className="text-[32px] font-bold leading-tight tracking-tight sm:text-[40px]">Kafedagi hamma ish bir joyda</h1>
        <p className="mt-4 max-w-lg text-base leading-relaxed text-[var(--muted)]">
          Kim nima qilyapti, telefoningizda ko'rinadi. Rahbar vazifa beradi, xodim topshiradi, hech narsa yo'qolmaydi.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link to="/kompaniya-ochish" className={buttonClass()}>
            Kompaniya ochish
          </Link>
          <Link to="/kirish" className={buttonClass('outline')}>
            Kirish
          </Link>
        </div>
        <p className="mt-4 text-xs text-[var(--faint)]">5 kishigacha bepul</p>
      </div>
      <HeroPreview />
    </section>
  );
}

export default function Landing() {
  return (
    <div className="min-h-screen bg-[var(--bg)] pb-20 md:pb-0">
      <LandingHeader />
      <Hero />

      {BLOCKS.map(({ id, title, Content }) => (
        <SectionShell key={id} id={id} title={title}>
          <Content />
        </SectionShell>
      ))}

      <LandingFooter />
      <MobileNav />
    </div>
  );
}
