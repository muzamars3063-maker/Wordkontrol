import test from 'node:test';
import assert from 'node:assert/strict';
import { MAX_SHIFT, duration, phase, totals, transition } from './time.js';

const t = +new Date('2026-12-28T23:59:00');
const start = transition([], 'start', t);
const paused = transition(start, 'pause', t + 30000);

test('duplicate start and pause preserve the active interval', () => {
  assert.deepEqual(transition(start, 'start', t + 10), start);
  assert.deepEqual(transition(paused, 'pause', t + 40000), paused);
  assert.equal(phase(paused, t + 40000), 'paused');
  assert.equal(totals(paused, '2026-12-28', t + 59000).work, 30000);
});

test('midnight splits work and breaks between local days', () => {
  const resumed = transition(paused, 'resume', t + 90000);
  const closed = transition(resumed, 'stop', t + 120000);
  for (const date of ['2026-12-28', '2026-12-29']) {
    const { work, rest } = totals(closed, date, t + 125000);
    assert.equal(work, 30000);
    assert.equal(rest, 30000);
  }
  assert.equal(phase(closed, t + 125000), 'idle');
});

test('stop during a break and start a second session', () => {
  const closed = transition(paused, 'stop', t + 40000);
  const next = transition(closed, 'start', t + 45000);
  assert.equal(duration(totals(next, '2026-12-28', t + 55000).work), '00:00:40');
  assert.equal(phase(next, t + 55000), 'running');
});

test('forgotten session stops at the shift limit', () => {
  const morning = +new Date('2026-12-28T08:00:00');
  const late = morning + 30 * 3600000;
  const open = transition([], 'start', morning);
  assert.equal(phase(open, late), 'expired');
  assert.equal(totals(open, '2026-12-28', late).work, MAX_SHIFT);
  assert.equal(totals(open, '2026-12-29', late).work, 0);
  assert.equal(transition(open, 'stop', late).at(-1).end, morning + MAX_SHIFT);
});
