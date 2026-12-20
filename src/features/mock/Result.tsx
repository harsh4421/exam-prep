import Signature from '../../components/ui/Signature';
import { motion } from 'motion/react';
import CountUp from '../../components/ui/CountUp';
import Confetti from '../../components/ui/Confetti';
import type { Q } from '../../lib/quiz';
import type { MockRecord, MockState } from '../../lib/storage';
import { fmtTime } from './mockLogic';

function verdict(pct: number) {
  if (pct >= 85) return ['Exam-ready.', 'That’s a top score. Keep it sharp with one mock a day.'];
  if (pct >= 65) return ['Good, nearly there.', 'Revise the questions you missed below, then try another mock.'];
  return ['Keep practising.', 'Go through each module in Practice mode, then come back for another mock.'];
}

export default function Result({ record, state, byKey, modules, onMistakes, onNew }: {
  record: MockRecord; state: MockState; byKey: Record<string, Q>; modules: string[]; onMistakes: () => void; onNew: () => void;
}) {
  const pct = record.total ? Math.round((record.score / record.total) * 100) : 0;
  const [title, body] = verdict(pct);
  // Only answered-and-wrong questions are saved as mistakes; unanswered ones aren't.
  const wrong = state.ids.filter((k) => k in state.ans && state.ans[k] !== byKey[k].a).length;
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-5">
      {pct >= 85 && <Confetti />}
      <section className="rounded-3xl border border-line bg-surface/85 p-6 text-center sm:p-10">
        <p className="text-muted">Mock exam result</p>
        <p className="mt-2 font-display text-[clamp(4rem,18vw,7.5rem)] leading-none font-extrabold">
          <CountUp to={record.score} duration={1.2} /><span className="text-muted">/{record.total}</span>
        </p>
        <motion.h2 initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.1 }} className="mt-4 font-display text-2xl font-bold">
          <span className={pct >= 85 ? 'hl hl-sweep' : ''}>{title}</span>
        </motion.h2>
        <p className="mx-auto mt-2 max-w-md text-muted">{body} Time taken: {fmtTime(record.seconds)}.</p>
        <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
          {wrong > 0 && <button type="button" onClick={onMistakes} className="h-12 rounded-xl bg-accent px-6 font-semibold text-accent-ink">Practise my mistakes</button>}
          <button type="button" onClick={onNew} className="h-12 rounded-xl border border-line bg-surface px-6 font-semibold">New mock exam</button>
        </div>
      </section>

      <section className="rounded-3xl border border-line bg-surface/85 p-5 sm:p-6">
        <h2 className="font-display text-lg font-bold">Score by module</h2>
        <ul className="mt-4 grid gap-3">
          {Object.entries(record.byModule).map(([m, [c, n]]) => (
            <li key={m}>
              <div className="flex justify-between gap-3 text-sm">
                <span className="min-w-0">{m}. {modules[+m - 1]}</span>
                <span className="shrink-0 tabular-nums text-muted">{c}/{n}</span>
              </div>
              <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-line">
                <motion.div className={`h-full rounded-full ${c / n >= 0.85 ? 'bg-ok' : c / n >= 0.5 ? 'bg-accent' : 'bg-bad'}`}
                  initial={{ width: 0 }} animate={{ width: `${(c / n) * 100}%` }} transition={{ duration: 0.8, delay: 0.3 }} />
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="grid gap-3">
        <h2 className="font-display text-lg font-bold">Review every question</h2>
        {state.ids.map((k, i) => {
          const q = byKey[k], a = state.ans[k], ok = a === q.a;
          return (
            <article key={k} className={`rounded-2xl border-l-4 bg-surface/85 p-4 ${ok ? 'border-ok' : 'border-bad'}`}>
              <p className="text-sm text-muted">{i + 1}. {ok ? 'Correct' : a === undefined ? 'Not answered' : 'Wrong'}</p>
              <p className="mt-1 font-semibold">{q.q}</p>
              {!ok && (
                <p className="mt-2 text-sm">
                  {a !== undefined && <><span className="text-muted">Your answer:</span> {q.o[a]}<br /></>}
                  <span className="text-muted">Correct:</span> <span className="hl">{q.o[q.a]}</span>
                </p>
              )}
              {q.e && <p className="mt-2 text-sm text-muted">{q.e}</p>}
            </article>
          );
        })}
      </section>

      <section className="flex flex-col items-center gap-1 py-6 text-center">
        <p className="text-muted">Every mock makes the real exam a little easier.</p>
        <Signature className="w-56" />
      </section>
    </div>
  );
}
