import test from 'node:test';
import assert from 'node:assert/strict';
import { doneBars, teamStats } from './teamStats.js';

const now = +new Date('2026-12-30T12:00');
const at = (text) => +new Date(text);
const users = [
  { uid: 'a', name: 'Ali', role: 'xodim' },
  { uid: 'b', name: 'Bek', role: 'rahbar' },
  { uid: 'd', name: 'Dir', role: 'direktor' },
  { uid: 'x', name: 'Xol', role: 'xodim', blocked: true },
];
const tasks = [
  { assigneeUid: 'a', status: 'work', dueDate: '2026-12-29' },
  { assigneeUid: 'b', status: 'done', dueDate: '2026-12-01', completedAt: '2026-12-30T10:00' },
  { assigneeUid: 'b', status: 'done', completedAt: '2026-12-20T10:00' },
  { assigneeUid: 'b', status: 'cancelled', dueDate: '2026-12-01' },
  { assigneeUid: 'b', status: 'new', dueDate: '2026-12-30' },
];

test('jamoa sonlari', () => {
  const sessions = [{ uid: 'a', start: at('2026-12-30T09:10'), end: null, pausedAt: null, breaks: [] }];
  const stats = teamStats({ users, tasks, sessions, workStart: '09:00', now });
  assert.deepEqual([stats.accepted, stats.overdue, stats.busy, stats.free, stats.total], [2, 1, 1, 1, 4]);
  assert.deepEqual([stats.people[0].came, stats.people[0].late, stats.people[0].mode], ['09:10', true, 'running']);
  assert.equal(teamStats({ users, tasks, sessions, now }).people[0].late, false);
});

test('grafik kunlari va haftalari', () => {
  assert.deepEqual(doneBars(tasks, 'days', now).map((bar) => bar.value), [0, 0, 0, 0, 0, 0, 1]);
  assert.deepEqual(doneBars(tasks, 'weeks', now).map((bar) => bar.value), [0, 0, 1, 1]);
});
