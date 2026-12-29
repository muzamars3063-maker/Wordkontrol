import { useEffect, useMemo, useState } from 'react';
import { isFirebaseConfigured } from '../../firebase/config.js';
import { saveDemoVideo } from '../../lib/startVideo.js';
import { createMany, listDocs, newId, transact, useCollection } from '../../lib/store.js';
import { transition } from './time.js';

// Har ish seansi alohida hujjat: { uid, companyId, start, end, pausedAt, breaks: [{ from, to }] }.
const NAME = 'workSessions';
const byStart = (a, b) => a.start - b.start;

// start uchun video majburiy: video va seans birga yoziladi.
export async function record(user, action, video) {
  const now = Date.now();
  if (action === 'start') {
    const mine = (await listDocs(NAME, (item) => item.uid === user.uid)).sort(byStart);
    const next = transition(mine, 'start', now);
    if (next.length === mine.length) return;
    if (!video) throw new Error('Video kerak.');
    const id = newId(NAME);
    const owner = { uid: user.uid, companyId: user.companyId };
    const writes = [{ name: NAME, id, data: { ...owner, ...next.at(-1), video: true } }];
    if (isFirebaseConfigured) writes.push({ name: 'startVideos', id, data: { ...owner, createdAt: now, video } });
    else await saveDemoVideo(id, video);
    await createMany(writes);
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
