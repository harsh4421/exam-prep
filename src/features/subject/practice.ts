import type { Q } from '../../lib/quiz';
import type { Answers } from '../../lib/storage';

export type Mode = 'practice' | 'revise' | 'mistakes' | 'bookmarks' | 'weak';
export type ListOpts = { mode: Mode; mod: number; diff: number; order?: string[]; bookmarks?: string[]; due?: string[] };

// The question keys to show for a mode and filters, in the order to show them.
export function practiceList(qs: Q[], answers: Answers, o: ListOpts): string[] {
  const marked = o.mode === 'bookmarks' ? new Set(o.bookmarks ?? []) : o.mode === 'revise' ? new Set(o.due ?? []) : null;
  const pool = qs.filter((q) =>
    (!o.mod || q.m === o.mod) &&
    (!o.diff || q.d === o.diff) &&
    (o.mode !== 'mistakes' || answers[q.key] === 0) &&
    (!marked || marked.has(q.key)));
  let keys = pool.map((q) => q.key);
  if (o.mode === 'weak') {
    keys = [...keys].sort((x, y) => (answers[x] === 1 ? 1 : 0) - (answers[y] === 1 ? 1 : 0));
  } else if (o.mode === 'practice' && o.order) {
    const inPool = new Set(keys);
    const ordered = o.order.filter((k) => inPool.has(k));
    if (ordered.length === keys.length) keys = ordered;
  }
  return keys;
}

export type WeakModule = { m: number; attempted: number; accuracy: number };

// Modules with at least `minAttempts` answered questions, lowest accuracy first.
export function weakModules(qs: Q[], answers: Answers, minAttempts = 5): WeakModule[] {
  const by = new Map<number, [number, number]>();
  for (const q of qs) {
    const a = answers[q.key];
    if (a !== 0 && a !== 1) continue;
    const t = by.get(q.m) ?? [0, 0];
    t[0]++; t[1] += a;
    by.set(q.m, t);
  }
  return [...by.entries()]
    .filter(([, [n]]) => n >= minAttempts)
    .map(([m, [n, c]]) => ({ m, attempted: n, accuracy: Math.round((c / n) * 100) }))
    .sort((x, y) => x.accuracy - y.accuracy || x.m - y.m);
}
