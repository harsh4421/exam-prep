import { beforeEach, expect, test } from 'vitest';
import { applyBackup, backupFileName, makeBackup, readBackup } from './backup';

beforeEach(() => localStorage.clear());

test('a backup holds every sprint progress key and nothing else', () => {
  localStorage.setItem('mcq:sepm', '{"abc12345":1}');
  localStorage.setItem('mcq:sepm:v2', '{"bookmarks":[]}');
  localStorage.setItem('mcq:site', '{"streak":{"count":3}}');
  localStorage.setItem('sprint:splash', '1');
  localStorage.setItem('other-site', 'x');
  const b = makeBackup(localStorage, new Date('2026-12-20T10:00:00Z'));
  expect(b).toMatchObject({ app: 'sprint', version: 1, exportedAt: '2026-12-20T10:00:00.000Z' });
  expect(Object.keys(b.data).sort()).toEqual(['mcq:sepm', 'mcq:sepm:v2', 'mcq:site']);
});

test('backing up and restoring on a fresh device brings the progress back', () => {
  localStorage.setItem('mcq:ml', '{"aaaa0001":1,"aaaa0002":0}');
  const text = JSON.stringify(makeBackup(localStorage));
  localStorage.clear();
  const r = readBackup(text);
  if (!r.ok) throw new Error(r.error);
  applyBackup(localStorage, r.backup);
  expect(localStorage.getItem('mcq:ml')).toBe('{"aaaa0001":1,"aaaa0002":0}');
});

test('restoring replaces the subjects in the file and leaves other subjects alone', () => {
  localStorage.setItem('mcq:sepm', '{"old":1}');
  localStorage.setItem('mcq:ml', '{"keep":1}');
  const r = readBackup(JSON.stringify({ app: 'sprint', version: 1, exportedAt: '2026-01-01T00:00:00.000Z', data: { 'mcq:sepm': '{"new":1}' } }));
  if (!r.ok) throw new Error(r.error);
  applyBackup(localStorage, r.backup);
  expect(localStorage.getItem('mcq:sepm')).toBe('{"new":1}');
  expect(localStorage.getItem('mcq:ml')).toBe('{"keep":1}');
});

test('files that are not sprint backups are refused with a plain reason, and nothing is written', () => {
  const bad: [string, RegExp][] = [
    ['not json', /not a sprint backup/],
    ['{"app":"other","version":1,"data":{}}', /not a sprint backup/],
    ['{"app":"sprint","version":9,"exportedAt":"x","data":{"mcq:a":"{}"}}', /newer version/],
    ['{"app":"sprint","version":1,"exportedAt":"x","data":{}}', /no progress/],
    ['{"app":"sprint","version":1,"exportedAt":"x","data":{"evil":"{}"}}', /damaged/],
    ['{"app":"sprint","version":1,"exportedAt":"x","data":{"mcq:a":"not json"}}', /damaged/],
    ['{"app":"sprint","version":1,"exportedAt":"x","data":{"mcq:a":5}}', /damaged/],
  ];
  for (const [text, msg] of bad) {
    const r = readBackup(text);
    expect(r.ok, text).toBe(false);
    if (!r.ok) expect(r.error, text).toMatch(msg);
  }
  expect(localStorage.length).toBe(0);
});

test('summary counts subjects and answered questions', () => {
  const r = readBackup(JSON.stringify({ app: 'sprint', version: 1, exportedAt: '2026-01-01T00:00:00.000Z', data: { 'mcq:sepm': '{"a":1,"b":0}', 'mcq:sepm:v2': '{}', 'mcq:ml': '{"c":1}', 'mcq:site': '{}' } }));
  expect(r.ok && r.summary).toEqual({ subjects: 2, answered: 3 });
});

test('the file name carries the date', () => {
  expect(backupFileName(new Date(2026, 11, 20))).toBe('sprint-progress-2026-12-20.json');
});
