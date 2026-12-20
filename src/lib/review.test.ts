import { beforeEach, expect, test } from 'vitest';
import { addDays, dueKeys, loadReview, nextReview, readiness, recordReview, type Review } from './review';
import { resetSubject } from './storage';

beforeEach(() => localStorage.clear());

test('days are added in local calendar days, across month ends', () => {
  expect(addDays('2026-12-30', 3)).toBe('2027-01-02');
  expect(addDays('2026-02-28', 1)).toBe('2026-03-01');
});

test('a wrong answer comes back tomorrow', () => {
  expect(nextReview(undefined, false, '2026-12-20')).toEqual({ step: 0, due: '2026-12-21' });
});

test('right answers when due move it on to 3 days, then 7, then it is learned', () => {
  let r = nextReview(undefined, false, '2026-12-20');
  r = nextReview(r, true, '2026-12-21');
  expect(r).toEqual({ step: 1, due: '2026-12-24' });
  r = nextReview(r, true, '2026-12-24');
  expect(r).toEqual({ step: 2, due: '2026-12-31' });
  expect(nextReview(r, true, '2026-12-31')).toBeUndefined();
});

test('a wrong answer at any step starts it over at 1 day', () => {
  expect(nextReview({ step: 2, due: '2026-12-31' }, false, '2026-12-31')).toEqual({ step: 0, due: '2027-01-01' });
});

test('getting it right before it is due does not skip a step', () => {
  const r = { step: 1, due: '2026-12-24' };
  expect(nextReview(r, true, '2026-12-22')).toEqual(r);
});

test('a right answer to a question never got wrong is not scheduled', () => {
  expect(nextReview(undefined, true, '2026-12-20')).toBeUndefined();
});

test('due questions: scheduled ones on or before today, plus old mistakes from before the schedule existed', () => {
  const review: Review = { a: { step: 0, due: '2026-12-20' }, b: { step: 1, due: '2026-12-23' }, c: { step: 0, due: '2026-12-19' } };
  const answers = { a: 0, b: 0, c: 0, old: 0, fine: 1 } as const;
  expect(dueKeys(review, answers, '2026-12-20').sort()).toEqual(['a', 'c', 'old']);
});

test('an old mistake answered right today moves on to the 3-day step', () => {
  recordReview('s', 'old', true, 0, '2026-12-20');
  expect(loadReview('s').old).toEqual({ step: 1, due: '2026-12-23' });
});

test('recorded reviews are saved per subject, and reset clears them', () => {
  recordReview('s', 'k', false, undefined, '2026-12-20');
  expect(loadReview('s').k).toEqual({ step: 0, due: '2026-12-21' });
  expect(loadReview('other')).toEqual({});
  resetSubject('s');
  expect(loadReview('s')).toEqual({});
});

test('a damaged review record is ignored, not trusted', () => {
  localStorage.setItem('mcq:s:review', JSON.stringify({ k: { step: 'x', due: 5 }, ok: { step: 1, due: '2026-12-21' } }));
  expect(loadReview('s')).toEqual({ ok: { step: 1, due: '2026-12-21' } });
});

test('readiness counts questions answered right and not waiting for revision', () => {
  const qs = ['a', 'b', 'c', 'd'].map((key) => ({ key }));
  const answers = { a: 1, b: 1, c: 0 } as const;
  const review: Review = { b: { step: 1, due: '2026-12-20' } };
  // a is known; b was a mistake and is due again; c is wrong; d not tried.
  expect(readiness(qs, answers, review, '2026-12-20')).toBe(0.25);
  // Once b is not due yet, it counts as known for now.
  expect(readiness(qs, answers, review, '2026-12-19')).toBe(0.5);
  expect(readiness([], {}, {}, '2026-12-20')).toBe(0);
});
