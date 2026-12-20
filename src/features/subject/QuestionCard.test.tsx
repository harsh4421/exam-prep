import { expect, test } from 'vitest';
import { render } from '@testing-library/react';
import QuestionCard from './QuestionCard';
import type { Q } from '../../lib/quiz';

const q = { key: 'k1', m: 1, d: 1, q: 'What is 2 + 2?', o: ['3', '4', '5', '22'], a: 1, e: 'Two plus two is four.' } as unknown as Q;
const card = (picked?: number, reveal = false) => <QuestionCard q={q} n={1} total={10} picked={picked} reveal={reveal} onPick={() => {}} subjectName="Maths" moduleName="Sums" />;

// A live region only speaks when its text changes after it is already on the page.
test('screen readers hear right or wrong: the live region is there, empty, before an answer', () => {
  const { container, rerender } = render(card());
  const live = container.querySelector('[aria-live="polite"]');
  expect(live?.textContent).toBe('');
  rerender(card(0, true));
  expect(container.querySelector('[aria-live="polite"]')).toBe(live);
  expect(live?.textContent).toContain('Not quite. The answer is B: 4.');
  expect(live?.textContent).toContain('Two plus two is four.');
});

test('a correct answer is announced as correct', () => {
  const { container, rerender } = render(card());
  rerender(card(1, true));
  expect(container.querySelector('[aria-live="polite"]')?.textContent).toMatch(/^Correct\./);
});
