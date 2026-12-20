import type { Q } from '../../lib/quiz';
import { localDay, type MockRecord, type MockState } from '../../lib/storage';

export function scoreMock(s: MockState, byKey: Record<string, Q>, now = Date.now(), date = new Date()): MockRecord {
  const byModule: Record<number, [number, number]> = {};
  let score = 0;
  for (const k of s.ids) {
    const q = byKey[k];
    if (!q) continue;
    const ok = s.ans[k] === q.a ? 1 : 0;
    score += ok;
    const t = byModule[q.m] ?? (byModule[q.m] = [0, 0]);
    t[0] += ok;
    t[1] += 1;
  }
  return { date: localDay(date), score, total: s.ids.length, seconds: Math.min(s.minutes ? s.minutes * 60 : Infinity, Math.max(0, Math.round((now - s.start) / 1000))), byModule };
}

export function unanswered(s: MockState): number {
  return s.ids.filter((k) => !(k in s.ans)).length;
}

// Seconds left for a timed mock, or null when the subject has no time limit.
export function timeLeft(start: number, now: number, minutes: number | undefined): number | null {
  if (!minutes || minutes <= 0) return null;
  return Math.max(0, Math.ceil(minutes * 60 - (now - start) / 1000));
}

export const fmtTime = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
