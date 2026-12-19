import { beforeEach, expect, test } from 'vitest';
import { buildCalendar, level } from './calendar';
import { loadSite, recordActivity } from './storage';

beforeEach(() => localStorage.clear());

test('recordActivity keeps a per-day log', () => {
  recordActivity('2026-12-18');
  recordActivity('2026-12-18');
  recordActivity('2026-12-19');
  expect(loadSite().activity).toEqual({ '2026-12-18': 2, '2026-12-19': 1 });
});

test('the activity log only keeps about 20 weeks', () => {
  recordActivity('2026-01-01');
  recordActivity('2026-12-19');
  expect(loadSite().activity).toEqual({ '2026-12-19': 1 });
});

test('level scales with the daily goal', () => {
  expect([0, 1, 5, 10, 19, 20, 50].map((n) => level(n, 20))).toEqual([0, 1, 2, 3, 3, 4, 4]);
});

test('buildCalendar makes weeks of 7 days ending on today, Sunday first', () => {
  // 2026-12-19 is a Saturday
  const weeks = buildCalendar({ '2026-12-19': 25, '2026-12-14': 3 }, '2026-12-19', 20, 3);
  expect(weeks).toHaveLength(3);
  expect(weeks.every((w) => w.length === 7)).toBe(true);
  expect(weeks[0][0].day).toBe('2026-11-29'); // a Sunday; the last column starts Sunday 13 Dec
  const last = weeks[2];
  expect(last[6]).toMatchObject({ day: '2026-12-19', count: 25, level: 4, future: false });
  expect(weeks[2][1]).toMatchObject({ day: '2026-12-14', count: 3, level: 1 });
});

test('days after today are marked future', () => {
  const weeks = buildCalendar({}, '2026-12-16', 20, 2); // a Wednesday
  const last = weeks[1];
  expect(last.map((c) => c.future)).toEqual([false, false, false, false, true, true, true]);
});
