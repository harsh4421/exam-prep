import { expect, test } from 'vitest';
import { weakestModule } from './ModuleProgress';
import type { Q } from '../../lib/quiz';

const q = (key: string, m: number): Q => ({ key, m, d: 1, q: key, o: ['a', 'b', 'c', 'd'], a: 0, e: '' });
const QS = [...'abcdef'.split('').map((k) => q(`1${k}`, 1)), ...'abcdef'.split('').map((k) => q(`2${k}`, 2)), q('3a', 3)];

test('the weakest module is the least ready one with at least 5 answers', () => {
  const answers = { '1a': 1, '1b': 1, '1c': 1, '1d': 1, '1e': 0, '2a': 1, '2b': 0, '2c': 0, '2d': 0, '2e': 0, '3a': 0 } as const;
  expect(weakestModule(['One', 'Two', 'Three'], QS, answers, {})).toBe(2);
});

test('no module is flagged until one has 5 answers', () => {
  expect(weakestModule(['One', 'Two'], QS, { '1a': 0, '2a': 0 }, {})).toBeNull();
});
