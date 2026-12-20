// Checks the real question files before every deploy (CI runs the tests first).
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, test } from 'vitest';
import { parseCSV, toQuestions } from './quiz';
import { problems, softCounts } from './contentRules';

type Subject = { id: string; file: string; modules: string[] };
const dir = resolve(process.cwd(), 'public/subjects');
const subjects: Subject[] = JSON.parse(readFileSync(resolve(dir, 'subjects.json'), 'utf8'));

// Today's counts. Lower these as questions are improved; a change that raises them fails the build.
const CEILING: Record<string, { shortExplanations: number; longestIsAnswer: number }> = {
  sepm: { shortExplanations: 36, longestIsAnswer: 280 },
  ml: { shortExplanations: 131, longestIsAnswer: 196 },
};

describe.each(subjects)('$id questions', (s) => {
  const rows = parseCSV(readFileSync(resolve(dir, s.file), 'utf8'));
  const { questions, errors } = toQuestions(rows, s.modules.length);

  test('every row is valid and has a stable id', () => {
    expect(rows[0][0]).toBe('id');
    expect(errors).toEqual([]);
    expect(questions.length).toBe(rows.length - 1);
  });

  test('no question breaks a content rule', () => {
    const found = questions.flatMap((q, i) => problems(q).map((p) => `row ${i + 2}: ${p}`));
    expect(found).toEqual([]);
  });

  test('every module has questions', () => {
    for (let m = 1; m <= s.modules.length; m++) expect(questions.some((q) => q.m === m), `module ${m}`).toBe(true);
  });

  test('quality never gets worse than today', () => {
    const now = softCounts(questions);
    const max = CEILING[s.id];
    expect(max, `add a CEILING entry for ${s.id}`).toBeDefined();
    expect(now.shortExplanations, 'explanations under 40 characters').toBeLessThanOrEqual(max.shortExplanations);
    expect(now.longestIsAnswer, 'questions where the answer is clearly the longest option').toBeLessThanOrEqual(max.longestIsAnswer);
  });
});
