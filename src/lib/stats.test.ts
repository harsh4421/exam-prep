import { expect, test } from 'vitest';
import { subjectStats } from './stats';
import type { Q } from './quiz';

const q = (key: string, m = 1): Q => ({ key, m, d: 1, q: key, o: ['a', 'b', 'c', 'd'], a: 0, e: '' });

test('subjectStats counts only known questions', () => {
  const s = subjectStats([q('a'), q('b'), q('c')], { a: 1, b: 0, gone: 1 });
  expect(s).toEqual({ total: 3, attempted: 2, correct: 1, accuracy: 50 });
});

test('subjectStats accuracy is null with no attempts', () => {
  expect(subjectStats([q('a')], {}).accuracy).toBeNull();
});
