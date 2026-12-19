import { expect, test } from 'vitest';
import { reportHref } from './QuestionCard';
import type { Q } from '../../lib/quiz';

const q: Q = { key: 'abc12345', m: 2, d: 1, q: 'What is 2 + 2?', o: ['4', '5', '6', '7'], a: 0, e: '' };

test('reportHref is undefined without a report URL', () => {
  expect(reportHref(undefined, 'Maths', q, 1)).toBeUndefined();
});

test('reportHref prefills title and body with the question and both answers', () => {
  const href = reportHref('https://github.com/o/r/issues/new', 'Maths', q, 1)!;
  const u = new URL(href);
  expect(u.origin + u.pathname).toBe('https://github.com/o/r/issues/new');
  expect(u.searchParams.get('title')).toBe('Question issue (Maths): What is 2 + 2?');
  const body = u.searchParams.get('body')!;
  expect(body).toContain('Question: What is 2 + 2?');
  expect(body).toContain('Answer shown as correct: 4');
  expect(body).toContain('My answer: 5');
  expect(body).toContain('Question id: abc12345');
  expect(body.endsWith('What is wrong:')).toBe(true);
});

test('reportHref leaves out "My answer" when nothing was picked', () => {
  const body = new URL(reportHref('https://x.test/new', 'Maths', q, undefined)!).searchParams.get('body')!;
  expect(body).not.toContain('My answer');
  expect(body).not.toMatch(/\n\n\n/);
});
