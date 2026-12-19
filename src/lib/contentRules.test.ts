import { expect, test } from 'vitest';
import { longestGivesItAway, problems, softCounts } from './contentRules';
import type { Q } from './quiz';

const q = (o: string[], a = 0, e = 'A full explanation of why this is right.'): Q => ({ key: '00000001', m: 1, d: 1, q: 'Q?', o, a, e });

test('a clean question has no problems', () => {
  expect(problems(q(['one', 'two', 'three', 'four']))).toEqual([]);
});

test('empty and repeated options, a missing explanation and letter references are problems', () => {
  expect(problems(q(['one', '', 'three', 'four']))).toContain('an option is empty');
  expect(problems(q(['Same', 'same', 'three', 'four']))).toContain('two options are the same');
  expect(problems(q(['one', 'two', 'three', 'four'], 0, ''))).toContain('explanation is empty');
  expect(problems(q(['one', 'two', 'Both option A and B', 'four']))[0]).toMatch(/names another by letter/);
});

test('class names like "A and B" are not mistaken for option letters', () => {
  expect(problems(q(['A', 'B', 'Both A and B', 'A tie']))).toEqual([]);
});

test('"all of the above" anywhere but last is a problem', () => {
  expect(problems(q(['All of the above', 'two', 'three', 'four']))).toContain('"all/none of the above" must be the last option(s)');
  expect(problems(q(['one', 'two', 'three', 'All of the above']))).toEqual([]);
});

test('the longest-option giveaway needs a clear margin', () => {
  expect(longestGivesItAway(q(['a much much longer right answer', 'short', 'tiny', 'small']))).toBe(true);
  expect(longestGivesItAway(q(['right one', 'wrong one', 'other one', 'last one']))).toBe(false);
});

test('soft counts add up short explanations and giveaways', () => {
  expect(softCounts([q(['a much much longer right answer', 'b', 'c', 'd'], 0, 'short')])).toEqual({ shortExplanations: 1, longestIsAnswer: 1 });
});
