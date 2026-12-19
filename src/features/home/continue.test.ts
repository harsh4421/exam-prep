import { beforeEach, expect, test } from 'vitest';
import { continueTarget } from './continue';
import { saveSite, saveV2 } from '../../lib/storage';

const subjects = [{ id: 'sepm', name: 'SEPM', file: 'sepm.csv', modules: ['a'] }, { id: 'ml', name: 'ML', file: 'ml.csv', modules: ['a'] }];

beforeEach(() => localStorage.clear());

test('continueTarget is null before any practice', () => {
  expect(continueTarget(subjects)).toBeNull();
});

test('continueTarget points at the last subject and its mode', () => {
  saveSite({ lastSubject: 'ml' });
  saveV2('ml', { lastMode: 'mistakes' });
  expect(continueTarget(subjects)).toEqual({ subject: subjects[1], mode: 'mistakes', mock: false });
});

test('continueTarget prefers a mock in progress', () => {
  saveSite({ lastSubject: 'sepm' });
  saveV2('sepm', { inProgressMock: { ids: ['a', 'b'], ans: { a: 1 }, flags: [], pos: 1, start: 0, done: false } });
  expect(continueTarget(subjects)).toEqual({ subject: subjects[0], mode: 'practice', mock: true, answered: 1, total: 2 });
});

test('continueTarget ignores a subject that no longer exists', () => {
  saveSite({ lastSubject: 'gone' });
  expect(continueTarget(subjects)).toBeNull();
});
