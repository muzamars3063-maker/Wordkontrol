import { Megaphone } from 'lucide-react';
import { isAnnouncementVisible } from '../../lib/data.js';
import { useCollection } from '../../lib/store.js';

// Hozir ko'rinadigan e'lonlar: direktorniki (companyNews) va adminning hammaga e'loni (announcements).
export function useNews(companyId) {
  const { items: own } = useCollection('companyNews', (item) => item.companyId === companyId);
  const { items: common } = useCollection('announcements');
  return [...own, ...common].filter((item) => isAnnouncementVisible(item, companyId)).sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
}

// Xodimda "Mening kunim", rahbarda doska, direktorda panel tepasida.
export default function News({ companyId }) {
  const visible = useNews(companyId);
  if (!visible.length) return null;
  return (
    <ul aria-label="E'lonlar" className="space-y-2">
      {visible.slice(0, 3).map((item) => (
        <li key={item.id} className="flex items-start gap-3 rounded-2xl bg-[var(--accent-soft)] px-4 py-3 text-sm">
          <Megaphone size={18} aria-hidden="true" className="mt-0.5 shrink-0" />
          <p className="min-w-0 break-words">{item.text}</p>
        </li>
      ))}
    </ul>
  );
}
