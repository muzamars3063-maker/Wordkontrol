export const goal = 8 * 3600000;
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

export function phase(sessions) {
  const last = sessions.at(-1);
  if (!last || last.end) return 'idle';
  return last.pausedAt ? 'paused' : 'running';
}

// Separate work intervals let a pause or a shift span midnight.
export function transition(sessions, action, now) {
  const mode = phase(sessions);
  if (action === 'start' && mode === 'idle') {
    return [...sessions, { start: now, breaks: [] }];
  }
  if (mode === 'idle') return sessions;
  const last = { ...sessions.at(-1) };
  if (action === 'pause' && mode === 'running') last.pausedAt = now;
  if ((action === 'resume' || action === 'stop') && mode === 'paused') {
    last.breaks = [...last.breaks, [last.pausedAt, now]];
    delete last.pausedAt;
  }
  if (action === 'stop') last.end = now;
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
    if (s.start >= to || (s.end ?? now) <= from) continue;
    start ??= Math.max(from, s.start);
    work += overlap(s.start, s.end ?? now);
    for (const [a, b] of s.breaks) rest += overlap(a, b);
    if (s.pausedAt) rest += overlap(s.pausedAt, now);
  }
  return { start, rest, work: work - rest };
}
