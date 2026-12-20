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

// ---- Stable question IDs: an optional `id` column, so fixing a question's wording keeps students' progress ----
const ID_HEADER = ['id', ...HEADER];
const FROZEN_ORDER_7 = 'w7,y7,z7,x7';

test('toQuestions uses the id column as the key when there is one', () => {
  const { questions, errors } = toQuestions([ID_HEADER, ['0badc0de', '1', 'easy', 'Q?', 'a', 'b', 'c', 'd', 'A', 'x']], 5);
  assert.deepEqual(errors, []);
  assert.equal(questions[0].key, '0badc0de');
});

test('editing the wording of a question with an id keeps its key and its option order', () => {
  const before = toQuestions([ID_HEADER, ['1234abcd', '1', 'easy', 'Waht is X?', 'a', 'b', 'c', 'd', 'A', 'x']], 5).questions[0];
  const after = toQuestions([ID_HEADER, ['1234abcd', '1', 'easy', 'What is X?', 'a', 'b', 'c', 'd', 'A', 'x']], 5).questions[0];
  assert.equal(before.key, after.key);
  assert.deepEqual(shuffleOptions(before).o, shuffleOptions(after).o);
});

test('without an id column the key is still the hash of the question, as before', () => {
  const { questions } = toQuestions([HEADER, ['1', 'easy', 'Q?', 'a', 'b', 'c', 'd', 'A', 'x']], 5);
  assert.equal(questions[0].key, hashText('Q?'));
});

test('a missing, malformed or repeated id is reported and the row skipped', () => {
  const rows = [
    ID_HEADER,
    ['aaaa0001', '1', 'easy', 'One?', 'a', 'b', 'c', 'd', 'A', 'x'],
    ['', '1', 'easy', 'Two?', 'a', 'b', 'c', 'd', 'A', 'x'],
    ['not-hex', '1', 'easy', 'Three?', 'a', 'b', 'c', 'd', 'A', 'x'],
    ['aaaa0001', '1', 'easy', 'Four?', 'a', 'b', 'c', 'd', 'A', 'x'],
  ];
  const { questions, errors } = toQuestions(rows, 5);
  assert.equal(questions.length, 1);
  assert.deepEqual(errors, [
    'row 3: id is empty (run npm run data:ids to fill it in)',
    'row 4: id "not-hex" must be 8 characters of 0-9 and a-f',
    'row 5: id "aaaa0001" is already used in row 2',
  ]);
});

test('the same question text under two ids is still reported as a duplicate', () => {
  const rows = [ID_HEADER, ['aaaa0001', '1', 'easy', 'Same?', 'a', 'b', 'c', 'd', 'A', 'x'], ['aaaa0002', '1', 'easy', 'Same?', 'p', 'q', 'r', 's', 'B', 'y']];
  assert.deepEqual(toQuestions(rows, 5).errors, ['row 3: duplicate of the question in row 2']);
});

// ---- "All of the above" and "None of the above" only make sense in last place ----
test('shuffleOptions keeps "all of the above" and "none of the above" last', () => {
  for (let i = 0; i < 60; i++) {
    const q: Q = { ...makeQ(i, 1, 3), o: ['w' + i, 'x' + i, 'y' + i, 'All of the above'] };
    const s = shuffleOptions(q);
    assert.equal(s.o[3], 'All of the above');
    assert.equal(s.o[s.a], 'All of the above');
    const n: Q = { ...makeQ(i, 1, 0), o: ['w' + i, 'x' + i, 'None of the above', 'All of these'] };
    assert.deepEqual(shuffleOptions(n).o.slice(2), ['None of the above', 'All of these']);
  }
});

test('questions without such options shuffle exactly as before, so saved option order is unchanged', () => {
  const q = makeQ(7, 1, 2);
  // Frozen from the current release: changing this would move options under students' saved mock answers.
  assert.deepEqual(shuffleOptions(q).o, shuffleOptions({ ...q }).o);
  assert.equal(shuffleOptions(q).o.join(), FROZEN_ORDER_7);
});

// ---- Right answers spread evenly over A–D in every module, never three of one letter in a row ----
import { arrangeOptions, legacyOrder } from './quiz';

function runs(letters: number[]) {
  let best = 0, n = 0;
  letters.forEach((x, i) => { n = i && x === letters[i - 1] ? n + 1 : 1; best = Math.max(best, n); });
  return best;
}

test('arrangeOptions keeps each question\'s options and its right answer, the same way every time', () => {
  const qs = subject([40, 40]);
  const a1 = arrangeOptions(qs), a2 = arrangeOptions(qs);
  assert.deepEqual(a1, a2);
  a1.forEach((s, i) => {
    assert.equal(s.o[s.a], qs[i].o[qs[i].a]);
    assert.deepEqual([...s.o].sort(), [...qs[i].o].sort());
    assert.deepEqual(s.p!.map((x) => qs[i].o[x]), s.o);
  });
});

test('arrangeOptions spreads right answers evenly in each module, at most two of a letter in a row', () => {
  const qs = subject([57, 41, 8]).map((q, i) => ({ ...q, a: i % 2 }));
  const out = arrangeOptions(qs);
  for (const m of [1, 2, 3]) {
    const letters = out.filter((q) => q.m === m).map((q) => q.a);
    const counts = [0, 1, 2, 3].map((x) => letters.filter((y) => y === x).length);
    assert.ok(Math.max(...counts) - Math.min(...counts) <= 1, `module ${m} counts ${counts}`);
    assert.ok(runs(letters) <= 2, `module ${m} letters ${letters}`);
  }
});

test('arrangeOptions keeps "all of the above" last', () => {
  const qs = subject([12]).map((q, i) => ({ ...q, o: [q.o[0], q.o[1], q.o[2], 'All of the above'], a: i % 3 === 0 ? 3 : 0 }));
  for (const s of arrangeOptions(qs)) assert.equal(s.o[3], 'All of the above');
});

test('real subjects show every letter as the right answer 20–30% of the time in every module', () => {
  for (const [file, mods] of [['sepm.csv', 5], ['ml.csv', 9]] as const) {
    const out = arrangeOptions(toQuestions(parseCSV(readFileSync(`public/subjects/${file}`, 'utf8')), mods).questions);
    for (let m = 1; m <= mods; m++) {
      const letters = out.filter((q) => q.m === m).map((q) => q.a);
      for (let x = 0; x < 4; x++) {
        const share = letters.filter((y) => y === x).length / letters.length;
        assert.ok(share >= 0.2 && share <= 0.3, `${file} module ${m} letter ${'ABCD'[x]}: ${share}`);
      }
      assert.ok(runs(letters) <= 2, `${file} module ${m}`);
    }
  }
});

test('legacyOrder is the option order the site used before, for moving saved mock answers', () => {
  const q = makeQ(7, 1, 2);
  assert.deepEqual(legacyOrder(q).map((i) => q.o[i]), shuffleOptions(q).o);
});
