import { test } from 'vitest';
import assert from 'node:assert/strict';
import { parseCSV, toQuestions, hashText, shuffleOptions, buildMock, type Q } from './quiz';

const HEADER = ['module', 'level', 'question', 'a', 'b', 'c', 'd', 'answer', 'explanation'];

function makeQ(i: number, m: number, a = 1): Q {
  const q = 'Question number ' + i;
  return { key: hashText(q), m, d: 1, q, o: ['w' + i, 'x' + i, 'y' + i, 'z' + i], a, e: '' };
}

test('parseCSV handles BOM and CRLF', () => {
  assert.deepEqual(parseCSV('﻿a,b\r\n1,2\r\n'), [['a', 'b'], ['1', '2']]);
});

test('parseCSV handles quotes, commas, newlines', () => {
  assert.deepEqual(parseCSV('x\n"a, ""b""\nc"\n'), [['x'], ['a, "b"\nc']]);
});

test('toQuestions maps a valid row', () => {
  const { questions, errors } = toQuestions([HEADER, ['2', 'tough', 'Q?', 'w', 'x', 'y', 'z', 'C', 'because']], 5);
  assert.equal(errors.length, 0);
  assert.equal(questions.length, 1);
  const q = questions[0];
  assert.equal(q.m, 2);
  assert.equal(q.d, 3);
  assert.equal(q.a, 2);
  assert.deepEqual(q.o, ['w', 'x', 'y', 'z']);
  assert.equal(q.e, 'because');
  assert.equal(q.key, hashText('Q?'));
});

test('toQuestions skips bad rows', () => {
  const rows = [
    HEADER,
    ['1', 'easy', 'Q1', 'a', 'b', 'c', 'd', 'E', 'x'],
    ['1', 'hard', 'Q2', 'a', 'b', 'c', 'd', 'A', 'x'],
    ['9', 'easy', 'Q3', 'a', 'b', 'c', 'd', 'A', 'x'],
    ['1', 'easy', 'Q4', 'a', 'b', 'c', 'd', 'A'],
  ];
  const { questions, errors } = toQuestions(rows, 5);
  assert.equal(questions.length, 0);
  assert.equal(errors.length, 4);
  for (const e of errors) assert.match(e, /row /);
});

test('parseCSV treats a quote inside an unquoted field as text', () => {
  const rows = parseCSV('h\n1,easy,The 5" screen,a\n2,b\n');
  assert.deepEqual(rows, [['h'], ['1', 'easy', 'The 5" screen', 'a'], ['2', 'b']]);
});

test('toQuestions reports a quote that is never closed', () => {
  const csv = HEADER.join(',') + '\n1,easy,Q1,a,b,c,d,A,e\n1,easy,"Q2 never closed,a,b,c,d,A,e\n1,easy,Q3,a,b,c,d,A,e\n';
  const { questions, errors } = toQuestions(parseCSV(csv), 5);
  assert.equal(questions.length, 1);
  assert.ok(errors.some((e) => /row 3: .*never closed/.test(e)), errors.join('|'));
});

test('toQuestions skips a duplicate question', () => {
  const rows = [HEADER, ['1', 'easy', 'Same?', 'a', 'b', 'c', 'd', 'A', 'x'], ['2', 'easy', 'Same?', 'p', 'q', 'r', 's', 'B', 'y']];
  const { questions, errors } = toQuestions(rows, 5);
  assert.equal(questions.length, 1);
  assert.deepEqual(errors, ['row 3: duplicate of the question in row 2']);
});

test('hashText is stable and trims', () => {
  assert.equal(hashText(' Hi '), hashText('Hi'));
  assert.match(hashText('Hi'), /^[0-9a-f]{8}$/);
});

test('shuffleOptions keeps the right answer', () => {
  const q = makeQ(7, 1, 2);
  const s1 = shuffleOptions(q);
  const s2 = shuffleOptions(q);
  assert.equal(s1.o[s1.a], q.o[q.a]);
  assert.deepEqual(s1, s2);
  assert.deepEqual([...s1.o].sort(), [...q.o].sort());
});

test('shuffleOptions spreads answers', () => {
  const counts = [0, 0, 0, 0];
  for (let i = 0; i < 400; i++) counts[shuffleOptions(makeQ(i, 1, 1)).a]++;
  for (const c of counts) assert.ok(c >= 60, 'counts ' + counts);
});

function subject(sizes: number[]) {
  const qs: Q[] = [];
  let i = 0;
  sizes.forEach((n, k) => { for (let j = 0; j < n; j++) qs.push(makeQ(i++, k + 1)); });
  return qs;
}
const uniq = (qs: Q[]) => new Set(qs.map((q) => q.key)).size;

test('buildMock spreads across modules', () => {
  const mock = buildMock(subject([30, 30, 30, 30, 30]), 5, 0);
  assert.equal(mock.length, 20);
  assert.equal(uniq(mock), 20);
  for (let m = 1; m <= 5; m++) assert.equal(mock.filter((q) => q.m === m).length, 4);
});

test('buildMock with a filter', () => {
  const mock = buildMock(subject([30, 30, 30, 30, 30]), 5, 3);
  assert.equal(mock.length, 20);
  assert.ok(mock.every((q) => q.m === 3));
});

test('buildMock with small modules', () => {
  const mock = buildMock(subject([2, 30, 30, 30, 30]), 5, 0);
  assert.equal(mock.length, 20);
  assert.equal(uniq(mock), 20);
  const tiny = buildMock(subject([7]), 1, 0);
  assert.equal(tiny.length, 7);
  assert.equal(uniq(tiny), 7);
});

import { readFileSync } from 'node:fs';
test('real subject files load without errors', () => {
  for (const [file, mods, n] of [['sepm.csv', 5, 504], ['ml.csv', 9, 498]] as const) {
    const { questions, errors } = toQuestions(parseCSV(readFileSync(`public/subjects/${file}`, 'utf8')), mods);
    assert.deepEqual(errors, []);
    assert.equal(questions.length, n);
  }
});
