import { useEffect, useMemo, useState } from 'react';
import { addDocItem, listDocs, transact, useCollection } from '../../lib/store.js';
import { transition } from './time.js';

// Har ish seansi alohida hujjat: { uid, companyId, start, end, pausedAt, breaks: [{ from, to }] }.
const NAME = 'workSessions';
const byStart = (a, b) => a.start - b.start;

export async function record(user, action) {
  const now = Date.now();
  if (action === 'start') {
    const mine = (await listDocs(NAME, (item) => item.uid === user.uid)).sort(byStart);
    const next = transition(mine, 'start', now);
    if (next.length > mine.length) await addDocItem(NAME, { uid: user.uid, companyId: user.companyId, ...next.at(-1) });
    return;
  }
  const open = await listDocs(NAME, (item) => item.uid === user.uid && !item.end);
  const last = open.sort(byStart).at(-1);
  if (!last) return;
  await transact(NAME, last.id, (current) => {
    const { end, pausedAt, breaks } = transition([current], action, now)[0];
    return { patch: { end, pausedAt, breaks } };
  });
}

// sessionsOf(uid): odamning seanslari. now har soniyada yangilanadi.
export function useTime() {
  const { items, loading, error } = useCollection(NAME);
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);
  const byUser = useMemo(() => {
    const map = new Map();
    [...items].sort(byStart).forEach((item) => map.set(item.uid, [...(map.get(item.uid) ?? []), item]));
    return map;
  }, [items]);
  return { sessionsOf: (uid) => byUser.get(uid) ?? [], loading, now, error: error ? "Ish vaqtini yuklab bo'lmadi. Sahifani yangilang." : '' };
}
