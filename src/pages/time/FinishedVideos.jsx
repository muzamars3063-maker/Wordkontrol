import { useState } from 'react';
import { Play } from 'lucide-react';
import { Button, Card, Pagination } from '../../components/ui.jsx';
import { useCollection } from '../../lib/store.js';
import StartVideos from './StartVideos.jsx';
import { dateKey, duration, endOf, hasReadyVideo } from './time.js';

const PAGE_SIZE = 5;
const clock = (time) => new Date(time).toTimeString().slice(0, 5);

// Direktor paneli: xodim ishini yakunlashi bilan videosi shu yerda chiqadi.
export default function FinishedVideos({ user, users }) {
  const { items, error } = useCollection('workSessions', (item) => item.companyId === user.companyId);
  const [page, setPage] = useState(1);
  const [watching, setWatching] = useState(null);
  const now = Date.now();
  const names = new Map(users.map((item) => [item.uid, item.name]));
  const list = items.filter((item) => hasReadyVideo(item, now)).sort((a, b) => endOf(b, now) - endOf(a, now));
  const pages = Math.max(1, Math.ceil(list.length / PAGE_SIZE));
  const current = Math.min(page, pages);

  return (
    <Card title="Tugagan ishlar videosi">
      {error ? (
        <p role="alert" className="text-sm">Videolar ro'yxatini yuklab bo'lmadi. Sahifani yangilang.</p>
      ) : list.length === 0 ? (
        <p className="text-sm text-[var(--muted)]">Xodim ishini yakunlasa, videosi shu yerda chiqadi.</p>
      ) : (
        <ul>
          {list.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE).map((item) => {
            const end = endOf(item, now);
            const rest = item.breaks.reduce((sum, pause) => sum + pause.to - pause.from, 0);
            const name = names.get(item.uid) ?? 'Jamoadan ketgan';
            return (
              <li key={item.id} className="flex flex-wrap items-center gap-3 border-t border-[var(--border)] py-4 first:border-t-0 first:pt-0 last:pb-0">
                <div className="min-w-0 flex-1 basis-48">
                  <p className="break-words font-semibold">{name}</p>
                  <p className="text-sm text-[var(--muted)]">
                    {dateKey(new Date(item.start))} · {clock(item.start)}–{clock(end)} · ishladi {duration(end - item.start - rest)}
                  </p>
                </div>
                <Button variant="outline" onClick={() => setWatching({ name, session: item })}>
                  <Play size={16} aria-hidden="true" /> Videoni ko'rish
                </Button>
              </li>
            );
          })}
        </ul>
      )}
      <Pagination page={current} pages={pages} onChange={setPage} />
      {watching ? <StartVideos name={watching.name} sessions={[watching.session]} onClose={() => setWatching(null)} /> : null}
    </Card>
  );
}
