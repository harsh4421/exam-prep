import { beforeEach, expect, test, vi } from 'vitest';
import {
  loadAnswers, saveAnswer, loadV2, saveV2, loadSite, saveSite, recordActivity, resetSubject, localDay, toggleBookmark, addMock,
  type MockRecord,
} from './storage';

beforeEach(() => {
  localStorage.clear();
  vi.restoreAllMocks();
});

test('loadAnswers reads legacy mcq:<id> data', () => {
  localStorage.setItem('mcq:sepm', JSON.stringify({ abc: 1, def: 0 }));
  expect(loadAnswers('sepm')).toEqual({ abc: 1, def: 0 });
});

test('saveAnswer keeps legacy format', () => {
  saveAnswer('sepm', 'abc', true);
  saveAnswer('sepm', 'def', false);
  expect(JSON.parse(localStorage.getItem('mcq:sepm')!)).toEqual({ abc: 1, def: 0 });
});

test('streak increments on consecutive days and resets after a gap', () => {
  expect(recordActivity('2026-12-18').streak.count).toBe(1);
  expect(recordActivity('2026-12-18').streak.count).toBe(1);
  expect(recordActivity('2026-12-19').streak.count).toBe(2);
  expect(recordActivity('2026-12-21').streak.count).toBe(1);
});

test('daily count resets on a new day', () => {
  recordActivity('2026-12-18');
  recordActivity('2026-12-18');
  expect(loadSite().daily).toEqual({ day: '2026-12-18', answered: 2, goal: 20 });
  expect(recordActivity('2026-12-19').daily.answered).toBe(1);
});

test('resetSubject clears mcq:<id> and mcq:<id>:v2 but not mcq:site', () => {
  saveAnswer('sepm', 'abc', true);
  saveV2('sepm', { bookmarks: ['abc'] });
  recordActivity('2026-12-19');
  resetSubject('sepm');
  expect(localStorage.getItem('mcq:sepm')).toBeNull();
  expect(localStorage.getItem('mcq:sepm:v2')).toBeNull();
  expect(loadSite().streak.count).toBe(1);
});

test('storage unavailable does not throw', () => {
  vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => { throw new Error('blocked'); });
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('blocked'); });
  expect(loadAnswers('sepm')).toEqual({});
  expect(() => saveAnswer('sepm', 'abc', true)).not.toThrow();
  expect(loadV2('sepm').bookmarks).toEqual([]);
  expect(() => recordActivity('2026-12-19')).not.toThrow();
});

test('v2 roundtrips inProgressMock', () => {
  const m = { ids: ['a', 'b'], ans: { a: 2 }, flags: ['b'], pos: 1, start: 1000, done: false };
  saveV2('ml', { inProgressMock: m });
  expect(loadV2('ml').inProgressMock).toEqual(m);
  saveV2('ml', { inProgressMock: undefined });
  expect(loadV2('ml').inProgressMock).toBeUndefined();
});

test('corrupt stored JSON falls back to defaults', () => {
  localStorage.setItem('mcq:sepm', '{not json');
  localStorage.setItem('mcq:site', '"oops"');
  expect(loadAnswers('sepm')).toEqual({});
  expect(loadSite().streak.count).toBe(0);
});

test('localDay uses local date parts', () => {
  expect(localDay(new Date(2026, 0, 5, 23, 59))).toBe('2026-01-05');
});

test('toggleBookmark adds and removes a key', () => {
  expect(toggleBookmark('sepm', 'abc')).toEqual(['abc']);
  expect(toggleBookmark('sepm', 'def')).toEqual(['abc', 'def']);
  expect(toggleBookmark('sepm', 'abc')).toEqual(['def']);
  expect(loadV2('sepm').bookmarks).toEqual(['def']);
});

test('history keeps the last 20 mocks', () => {
  for (let i = 0; i < 25; i++) {
    const r: MockRecord = { date: `d${i}`, score: i, total: 20, seconds: 60, byModule: {} };
    addMock('sepm', r);
  }
  const mocks = loadV2('sepm').mocks;
  expect(mocks).toHaveLength(20);
  expect(mocks[0].date).toBe('d5');
  expect(mocks[19].date).toBe('d24');
});

test('saveSite merges theme', () => {
  saveSite({ theme: 'light' });
  expect(loadSite().theme).toBe('light');
});
