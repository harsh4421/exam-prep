// Quality rules for the question files. Hard rules block a deploy; soft counts may only go down (a ratchet),
// so the content can be improved step by step without a deploy ever making it worse.
import { PINNED, type Q } from './quiz';

export const SHORT_EXPLANATION = 40;

// The right option is clearly the longest one: students can guess it without knowing the topic.
export function longestGivesItAway(q: Q): boolean {
  const lens = q.o.map((o) => o.length);
  const others = lens.filter((_, i) => i !== q.a);
  return lens[q.a] > 1.4 * Math.max(...others);
}

export function problems(q: Q): string[] {
  const out: string[] = [];
  if (q.o.some((o) => !o)) out.push('an option is empty');
  if (new Set(q.o.map((o) => o.toLowerCase())).size < 4) out.push('two options are the same');
  if (!q.e) out.push('explanation is empty');
  if (q.o.some((o) => /\boptions? [A-D]\b/.test(o))) out.push('an option names another by letter, but letters change when options are shuffled');
  const pinned = q.o.map((o) => PINNED.test(o));
  if (pinned.some((p, i) => p && pinned.slice(i + 1).some((x) => !x))) out.push('"all/none of the above" must be the last option(s)');
  return out;
}

export function softCounts(qs: Q[]) {
  return {
    shortExplanations: qs.filter((q) => q.e.length < SHORT_EXPLANATION).length,
    longestIsAnswer: qs.filter(longestGivesItAway).length,
  };
}
