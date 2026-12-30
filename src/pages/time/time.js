export const goal = 8 * 3600000;
// Yakunlash unutilsa, seans shu vaqtdan keyin hisoblanmaydi.
export const MAX_SHIFT = 12 * 3600000;
const pad = (n) => String(n).padStart(2, '0');

export function dateKey(date = new Date()) {
  return [date.getFullYear(), pad(date.getMonth() + 1), pad(date.getDate())].join('-');
}

export function shift(key, offset) {
  const d = new Date(key + 'T12:00');
  d.setDate(d.getDate() + offset);
  return dateKey(d);
}

export function duration(ms) {
  const seconds = Math.floor(Math.max(0, ms) / 1000);
  return [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60].map(pad).join(':');
}

export function endOf(session, now) {
  return session.end ?? Math.min(now, session.start + MAX_SHIFT);
}

// Video direktorga ish tugagach ko'rinadi (yakunlash unutilgan bo'lsa, 12 soatdan keyin).
export function hasReadyVideo(session, now) {
  return Boolean(session.video) && (Boolean(session.end) || now - session.start > MAX_SHIFT);
}

export function phase(sessions, now = Date.now()) {
  const last = sessions.at(-1);
  if (!last || last.end) return 'idle';
  if (now - last.start > MAX_SHIFT) return 'expired';
  return last.pausedAt ? 'paused' : 'running';
}

// Separate work intervals let a pause or a shift span midnight.
export function transition(sessions, action, now) {
  const mode = phase(sessions, now);
  if (action === 'start' && mode === 'idle') {
    return [...sessions, { start: now, end: null, pausedAt: null, breaks: [] }];
  }
  if (mode === 'idle') return sessions;
  const last = { ...sessions.at(-1) };
  if (action === 'pause' && mode === 'running') last.pausedAt = now;
  if ((action === 'resume' && mode === 'paused') || (action === 'stop' && last.pausedAt)) {
    last.breaks = [...last.breaks, { from: last.pausedAt, to: endOf(last, now) }];
    last.pausedAt = null;
  }
  if (action === 'stop') last.end = endOf(last, now);
  return [...sessions.slice(0, -1), last];
}

export function totals(sessions, key, now = Date.now()) {
  const from = +new Date(key + 'T00:00');
  const to = +new Date(shift(key, 1) + 'T00:00');
  const overlap = (start, end) => Math.max(0, Math.min(to, end) - Math.max(from, start));
  let work = 0,
    rest = 0,
    start = null;
  for (const s of sessions) {
    const end = endOf(s, now);
    if (s.start >= to || end <= from) continue;
    start ??= Math.max(from, s.start);
    work += overlap(s.start, end);
    for (const pause of s.breaks) rest += overlap(pause.from, pause.to);
    if (s.pausedAt) rest += overlap(s.pausedAt, end);
  }
  return { start, rest, work: work - rest };
}
