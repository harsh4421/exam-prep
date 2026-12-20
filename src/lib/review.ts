// Spaced repetition: a question answered wrong comes back after 1 day, then 3, then 7.
// Answering it right when it is due moves it to the next step; right at the last step and it is learned (dropped).
// Answering it wrong at any step starts it over. Kept per subject in localStorage under mcq:<subject>:review.
import { localDay, type Answers } from './storage';

export const INTERVALS = [1, 3, 7] as const;
export type Entry = { step: number; due: string };
export type Review = Record<string, Entry>;

const keyFor = (id: string) => `mcq:${id}:review`;
const DAY = /^\d{4}-\d{2}-\d{2}$/;

export function addDays(day: string, n: number): string {
  const [y, m, d] = day.split('-').map(Number);
  return localDay(new Date(y, m - 1, d + n));
}

/** The schedule entry after one answer, or undefined when the question needs no more revision. */
export function nextReview(cur: Entry | undefined, correct: boolean, today: string): Entry | undefined {
  if (!correct) return { step: 0, due: addDays(today, INTERVALS[0]) };
  if (!cur) return undefined;
  if (cur.due > today) return cur; // answered early: no skipping ahead
  const step = cur.step + 1;
  return step < INTERVALS.length ? { step, due: addDays(today, INTERVALS[step]) } : undefined;
}

export function loadReview(id: string): Review {
  try {
    const v = JSON.parse(localStorage.getItem(keyFor(id)) || '{}');
    if (!v || typeof v !== 'object' || Array.isArray(v)) return {};
    const out: Review = {};
    for (const [k, e] of Object.entries(v as Record<string, Partial<Entry>>)) {
      if (e && Number.isInteger(e.step) && e.step! >= 0 && e.step! < INTERVALS.length && typeof e.due === 'string' && DAY.test(e.due)) out[k] = { step: e.step!, due: e.due };
    }
    return out;
  } catch {
    return {};
  }
}

/**
 * Call before saving the answer, with the question's previous result: a mistake from before
 * this schedule existed (previous 0, nothing scheduled) counts as due today.
 */
export function recordReview(id: string, key: string, correct: boolean, previous: 0 | 1 | undefined, today = localDay()): Review {
  const r = loadReview(id);
  const cur = r[key] ?? (previous === 0 ? { step: 0, due: today } : undefined);
  const next = nextReview(cur, correct, today);
  if (next) r[key] = next; else delete r[key];
  try { localStorage.setItem(keyFor(id), JSON.stringify(r)); } catch { /* storage full or blocked */ }
  return r;
}

/** Questions to revise today: scheduled on or before today, plus older mistakes not yet scheduled. */
export function dueKeys(review: Review, answers: Answers, today = localDay()): string[] {
  const out = Object.keys(review).filter((k) => review[k].due <= today);
  for (const [k, a] of Object.entries(answers)) if (a === 0 && !review[k]) out.push(k);
  return out;
}

/** Share of the questions answered right and not waiting for revision today. */
export function readiness(qs: { key: string }[], answers: Answers, review: Review, today = localDay()): number {
  if (!qs.length) return 0;
  const known = qs.filter((q) => answers[q.key] === 1 && !(review[q.key] && review[q.key].due <= today)).length;
  return known / qs.length;
}
