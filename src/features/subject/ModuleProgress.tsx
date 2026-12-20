import CometDial from '../../components/ui/CometDial';
import type { Q } from '../../lib/quiz';
import { readiness, type Review } from '../../lib/review';
import type { Answers } from '../../lib/storage';

/** The module to flag as weakest: lowest readiness among modules with at least `min` answers. */
export function weakestModule(modules: string[], qs: Q[], answers: Answers, review: Review, min = 5): number | null {
  let best: number | null = null, bestR = Infinity;
  modules.forEach((_, i) => {
    const mq = qs.filter((q) => q.m === i + 1);
    if (mq.filter((q) => q.key in answers).length < min) return;
    const r = readiness(mq, answers, review);
    if (r < bestR) { bestR = r; best = i + 1; }
  });
  return best;
}

// One dial per module: how ready you are, meaning questions you got right and don't need to revise yet,
// out of all its questions. The small line shows how much you've tried and what is due for revision.
export default function ModuleProgress({ modules, qs, answers, review }: { modules: string[]; qs: Q[]; answers: Answers; review: Review }) {
  const weakest = weakestModule(modules, qs, answers, review);
  return (
    <section className="rounded-3xl border border-line bg-surface/80 p-5 backdrop-blur-sm">
      <h2 className="font-display text-lg font-bold">Readiness by module</h2>
      <p className="mt-1 text-sm text-muted">Questions you got right and don’t need to revise yet.</p>
      <ul className="mt-4 grid grid-cols-2 gap-2.5 md:grid-cols-3 lg:grid-cols-1 lg:gap-3">
        {modules.map((name, i) => {
          const mq = qs.filter((q) => q.m === i + 1);
          const done = mq.filter((q) => q.key in answers).length;
          const ready = readiness(mq, answers, review);
          const pct = Math.round(ready * 100);
          const color = ready >= 0.8 ? 'var(--ok)' : 'var(--accent)';
          return (
            <li key={i} className="flex flex-col items-start gap-2 rounded-2xl bg-surface-2/60 p-3 lg:flex-row lg:items-center lg:gap-3.5">
              <CometDial value={ready} size={64} color={color} label={`Module ${i + 1}: ${pct}% ready`}>
                <span className="text-xs tabular-nums">{pct}%</span>
              </CometDial>
              <div className="min-w-0 text-sm">
                <p className="font-semibold leading-snug">
                  {i + 1}. {name}
                  {weakest === i + 1 && <span className="ml-2 inline-block rounded-md bg-bad/15 px-1.5 py-0.5 align-middle text-xs font-semibold text-bad">Weakest</span>}
                </p>
                <p className="mt-0.5 text-muted tabular-nums">{done}/{mq.length} tried</p>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
