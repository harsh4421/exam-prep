import type { Q } from '../../lib/quiz';
import type { Answers } from '../../lib/storage';

export default function ModuleProgress({ modules, qs, answers }: { modules: string[]; qs: Q[]; answers: Answers }) {
  return (
    <section className="rounded-3xl border border-line bg-surface/80 p-5 backdrop-blur-sm">
      <h2 className="font-display text-lg font-bold">Progress by module</h2>
      <ul className="mt-4 grid gap-3.5">
        {modules.map((name, i) => {
          const mq = qs.filter((q) => q.m === i + 1);
          const done = mq.filter((q) => q.key in answers).length;
          const right = mq.filter((q) => answers[q.key] === 1).length;
          return (
            <li key={i}>
              <div className="flex justify-between gap-3 text-sm">
                <span className="truncate">{i + 1}. {name}</span>
                <span className="shrink-0 text-muted tabular-nums" title="Correct / questions">{right}/{mq.length}</span>
              </div>
              <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-line">
                <div className="h-full rounded-full bg-accent transition-[width] duration-700" style={{ width: `${mq.length ? (done / mq.length) * 100 : 0}%` }} />
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
