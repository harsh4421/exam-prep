import type { Q } from './quiz';
import type { Answers } from './storage';

export type Stats = { total: number; attempted: number; correct: number; accuracy: number | null };

// Only answers for questions that still exist count, so edited CSVs don't inflate numbers.
export function subjectStats(qs: Q[], answers: Answers): Stats {
  let attempted = 0, correct = 0;
  for (const q of qs) {
    const a = answers[q.key];
    if (a === 0 || a === 1) { attempted++; correct += a; }
  }
  return { total: qs.length, attempted, correct, accuracy: attempted ? Math.round((correct / attempted) * 100) : null };
}
