import { expect, test } from 'vitest';
import { scoreMock, unanswered, timeLeft } from './mockLogic';
import type { Q } from '../../lib/quiz';
import type { MockState } from '../../lib/storage';

const q = (key: string, m: number, a: number): Q => ({ key, m, d: 1, q: key, o: ['a', 'b', 'c', 'd'], a, e: '' });
const byKey = { k1: q('k1', 1, 0), k2: q('k2', 1, 2), k3: q('k3', 2, 1), k4: q('k4', 3, 3) };

test('scoreMock counts correct answers and builds byModule', () => {
  const s: MockState = { ids: ['k1', 'k2', 'k3', 'k4'], ans: { k1: 0, k2: 1, k3: 1 }, flags: [], pos: 0, start: 1000, done: false };
  const r = scoreMock(s, byKey, 61000, new Date(2026, 11, 20, 10, 0));
  expect(r.score).toBe(2);
  expect(r.total).toBe(4);
  expect(r.seconds).toBe(60);
  expect(r.byModule).toEqual({ 1: [1, 2], 2: [1, 1], 3: [0, 1] });
  expect(r.date).toBe('2026-12-20');
});

test('unanswered count is total minus answered', () => {
  const s: MockState = { ids: ['k1', 'k2', 'k3'], ans: { k2: 3 }, flags: ['k1'], pos: 0, start: 0, done: false };
  expect(unanswered(s)).toBe(2);
});

test('timeLeft counts down from mockMinutes and never goes below 0', () => {
  expect(timeLeft(0, 30_000, 1)).toBe(30);
  expect(timeLeft(0, 120_000, 1)).toBe(0);
  expect(timeLeft(0, 5_000, undefined)).toBeNull();
});

test('a timed mock records at most its time limit', () => {
  const s: MockState = { ids: ['k1'], ans: { k1: 0 }, flags: [], pos: 0, start: 0, done: false, minutes: 30 };
  expect(scoreMock(s, byKey, 5 * 60 * 60_000).seconds).toBe(30 * 60);
  expect(scoreMock(s, byKey, 90_000).seconds).toBe(90);
});
