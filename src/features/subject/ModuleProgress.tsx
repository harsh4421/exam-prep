import CometDial from '../../components/ui/CometDial';
import type { Q } from '../../lib/quiz';
import type { Answers } from '../../lib/storage';

// One dial per module: how much of it you have attempted. The small line shows right answers out of questions.
export default function ModuleProgress({ modules, qs, answers }: { modules: string[]; qs: Q[]; answers: Answers }) {
  return (
    <section className="rounded-3xl border border-line bg-surface/80 p-5 backdrop-blur-sm">
      <h2 className="font-display text-lg font-bold">Progress by module</h2>
      <ul className="mt-4 grid gap-3">
        {modules.map((name, i) => {
          const mq = qs.filter((q) => q.m === i + 1);
          const done = mq.filter((q) => q.key in answers).length;
          const right = mq.filter((q) => answers[q.key] === 1).length;
          const pct = mq.length ? done / mq.length : 0;
          return (
            <li key={i} className="flex items-center gap-3.5 rounded-2xl bg-surface-2/60 p-3">
              <CometDial value={pct} size={64} color={pct >= 1 ? 'var(--ok)' : 'var(--accent)'} label={`Module ${i + 1}: ${Math.round(pct * 100)}% attempted`}>
                <span className="text-xs tabular-nums">{Math.round(pct * 100)}%</span>
              </CometDial>
              <div className="min-w-0 text-sm">
                <p className="font-semibold leading-snug">{i + 1}. {name}</p>
                <p className="mt-0.5 text-muted tabular-nums" title="Correct / questions">{right} right · {done}/{mq.length} done</p>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
