import { expect, test } from 'vitest';
import { practiceList, weakModules } from './practice';
import type { Q } from '../../lib/quiz';

const q = (key: string, m: number, d: 1 | 2 | 3 = 1): Q => ({ key, m, d, q: key, o: ['a', 'b', 'c', 'd'], a: 0, e: '' });
const QS = [q('a', 1, 1), q('b', 1, 2), q('c', 2, 1), q('d', 2, 3), q('e', 3, 1)];

test('practiceList filters by module and level', () => {
  expect(practiceList(QS, {}, { mode: 'practice', mod: 1, diff: 0 })).toEqual(['a', 'b']);
  expect(practiceList(QS, {}, { mode: 'practice', mod: 0, diff: 1 })).toEqual(['a', 'c', 'e']);
  expect(practiceList(QS, {}, { mode: 'practice', mod: 2, diff: 3 })).toEqual(['d']);
});

test('mistakes mode returns only questions answered 0', () => {
  expect(practiceList(QS, { a: 0, b: 1, d: 0 }, { mode: 'mistakes', mod: 0, diff: 0 })).toEqual(['a', 'd']);
});

test('order is respected when it covers the pool', () => {
  expect(practiceList(QS, {}, { mode: 'practice', mod: 0, diff: 0, order: ['e', 'd', 'c', 'b', 'a'] })).toEqual(['e', 'd', 'c', 'b', 'a']);
  // an order missing keys is ignored
  expect(practiceList(QS, {}, { mode: 'practice', mod: 0, diff: 0, order: ['e', 'd'] })).toEqual(['a', 'b', 'c', 'd', 'e']);
  // an order is filtered down to the current pool
  expect(practiceList(QS, {}, { mode: 'practice', mod: 1, diff: 0, order: ['e', 'b', 'd', 'a', 'c'] })).toEqual(['b', 'a']);
});

test('bookmarks mode returns only bookmarked keys', () => {
  expect(practiceList(QS, {}, { mode: 'bookmarks', mod: 0, diff: 0, bookmarks: ['d', 'a', 'zzz'] })).toEqual(['a', 'd']);
});

test('weak mode puts unanswered and wrong questions first', () => {
  expect(practiceList(QS, { a: 1, b: 0 }, { mode: 'weak', mod: 1, diff: 0 })).toEqual(['b', 'a']);
  expect(practiceList(QS, { c: 1 }, { mode: 'weak', mod: 2, diff: 0 })).toEqual(['d', 'c']);
});

test('weakModules ignores modules under 5 attempts and sorts by accuracy', () => {
  const qs: Q[] = [];
  for (let m = 1; m <= 3; m++) for (let i = 0; i < 6; i++) qs.push(q(`m${m}q${i}`, m));
  const ans: Record<string, 0 | 1> = {};
  // module 1: 5 attempts, 4 right (80%); module 2: 6 attempts, 3 right (50%); module 3: 4 attempts
  for (let i = 0; i < 5; i++) ans[`m1q${i}`] = i < 4 ? 1 : 0;
  for (let i = 0; i < 6; i++) ans[`m2q${i}`] = i < 3 ? 1 : 0;
  for (let i = 0; i < 4; i++) ans[`m3q${i}`] = 0;
  expect(weakModules(qs, ans)).toEqual([
    { m: 2, attempted: 6, accuracy: 50 },
    { m: 1, attempted: 5, accuracy: 80 },
  ]);
});

test('revise mode shows only the questions due today, still filtered by module and level', () => {
  expect(practiceList(QS, {}, { mode: 'revise', mod: 0, diff: 0, due: ['d', 'a', 'zz'] })).toEqual(['a', 'd']);
  expect(practiceList(QS, {}, { mode: 'revise', mod: 2, diff: 0, due: ['d', 'a'] })).toEqual(['d']);
  expect(practiceList(QS, {}, { mode: 'revise', mod: 0, diff: 0 })).toEqual([]);
});
