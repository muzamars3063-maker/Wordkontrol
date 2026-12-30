// Ismatilla: Katta ekran. Zaldagi televizor uchun: sonlar o'zi yangilanib turadi.
import { useEffect, useRef, useState } from 'react';
import { Maximize, Minimize } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { useNews } from '../../components/company/News.jsx';
import { useTeamStats } from '../../components/panel.jsx';
import { Button } from '../../components/ui.jsx';
import { useAuth } from '../../lib/auth.jsx';
import { useCollection } from '../../lib/store.js';
import { clock } from '../../lib/teamStats.js';

const WEEK = ['Yakshanba', 'Dushanba', 'Seshanba', 'Chorshanba', 'Payshanba', 'Juma', 'Shanba'];
const MONTHS = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr'];
// Kompyuterdagi localhost manzilini telefon ocha olmaydi.
const isLocal = ['localhost', '127.0.0.1', '[::1]'].includes(window.location.hostname);

export default function BigScreen() {
  const { user } = useAuth();
  const mine = (item) => item.companyId === user.companyId;
  const { items: users } = useCollection('users', mine);
  const { items: tasks } = useCollection('tasks', mine);
  const stats = useTeamStats(user.companyId, users, tasks);
  const { visible } = useNews(user.companyId);
  const [now, setNow] = useState(() => new Date());
  const [full, setFull] = useState(false);
  const screen = useRef(null);

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    const change = () => setFull(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', change);
    return () => {
      clearInterval(timer);
      document.removeEventListener('fullscreenchange', change);
    };
  }, []);

  // To'liq ekranda televizor o'chib qolmasin.
  useEffect(() => {
    if (!full) return undefined;
    let lock = null;
    let active = true;
    navigator.wakeLock
      ?.request('screen')
      .then((value) => {
        if (active) lock = value;
        else value.release();
      })
      .catch(() => {});
    return () => {
      active = false;
      lock?.release();
    };
  }, [full]);

  const numbers = [
    ['Qabul qilindi', stats.accepted],
    ['Kechikdi', stats.overdue, stats.overdue > 0],
    ['Band', stats.busy],
    ["Bo'sh", stats.free],
  ];

  return (
    <div ref={screen} className={`space-y-8 bg-[var(--bg)] ${full ? 'overflow-y-auto p-10' : ''}`}>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <h1 className="break-words text-3xl font-bold tracking-tight sm:text-5xl">{stats.company?.name ?? user.companyName}</h1>
          <p className="mt-2 text-lg text-[var(--muted)]">
            {WEEK[now.getDay()]}, {now.getDate()}-{MONTHS[now.getMonth()]}
          </p>
        </div>
        <div className="flex items-center gap-4">
          <time className="text-4xl font-bold tabular-nums sm:text-6xl">{clock(now)}</time>
          <Button
            variant="outline"
            onClick={() => (full ? document.exitFullscreen() : screen.current.requestFullscreen?.()?.catch(() => {}))}
          >
            {full ? <Minimize size={16} aria-hidden="true" /> : <Maximize size={16} aria-hidden="true" />}
            {full ? 'Chiqish' : "To'liq ekran"}
          </Button>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {numbers.map(([label, value, bad]) => (
          <div key={label} className="rounded-2xl border border-[var(--border)] bg-[var(--panel)] p-6">
            <p className="text-lg text-[var(--muted)]">{label}</p>
            <p className={`mt-3 text-6xl font-bold leading-none sm:text-7xl ${bad ? 'text-[var(--danger)]' : ''}`}>{value}</p>
          </div>
        ))}
      </div>
      <div className={isLocal ? '' : 'grid items-start gap-4 lg:grid-cols-[1fr_auto]'}>
        <section className="rounded-2xl border border-[var(--border)] bg-[var(--panel)] p-6">
          <h2 className="text-2xl font-semibold">E'lonlar</h2>
          {visible.length === 0 ? (
            <p className="mt-3 text-lg text-[var(--muted)]">Hozircha e'lon yo'q.</p>
          ) : (
            <ul>
              {visible.slice(0, 3).map((item) => (
                <li key={item.id} className="break-words border-t border-[var(--border)] py-4 text-xl first:border-t-0 last:pb-0 sm:text-2xl">
                  {item.text}
                </li>
              ))}
            </ul>
          )}
        </section>
        {isLocal ? null : (
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--panel)] p-6 text-center">
            <QRCodeSVG value={`${window.location.origin}/kirish`} size={176} marginSize={2} title="Saytga kirish QR kodi" className="mx-auto rounded-xl" />
            <p className="mt-3 text-[var(--muted)]">Telefondan kirish</p>
          </div>
        )}
      </div>
    </div>
  );
}
