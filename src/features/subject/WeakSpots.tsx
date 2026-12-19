import type { WeakModule } from './practice';

export default function WeakSpots({ weak, modules, onPick }: { weak: WeakModule[]; modules: string[]; onPick: (m: number) => void }) {
  if (!weak.length) {
    return (
      <div className="rounded-3xl border border-line bg-surface/85 p-7">
        <h2 className="font-display text-2xl font-bold">No weak spots yet</h2>
        <p className="mt-2 text-muted">Answer at least 5 questions in a module and it shows up here, weakest first, so you know what to revise.</p>
      </div>
    );
  }
  return (
    <div className="rounded-3xl border border-line bg-surface/85 p-5 sm:p-7">
      <h2 className="font-display text-2xl font-bold">Your weakest modules</h2>
      <p className="mt-1 text-muted">Based on your answers so far. Practising a module shows questions you got wrong or haven’t tried first.</p>
      <ul className="mt-5 grid gap-3">
        {weak.map((w) => (
          <li key={w.m} className="flex items-center gap-4 rounded-2xl border border-line bg-surface-2/50 p-4">
            <div className={`grid h-14 w-14 shrink-0 place-items-center rounded-xl font-display text-lg font-bold tabular-nums ${w.accuracy < 50 ? 'bg-bad/15 text-bad' : w.accuracy < 75 ? 'bg-hl/15 text-hl' : 'bg-ok/15 text-ok'}`}>
              {w.accuracy}%
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-semibold">{w.m}. {modules[w.m - 1]}</p>
              <p className="text-sm text-muted">{w.attempted} answered</p>
            </div>
            <button type="button" onClick={() => onPick(w.m)} className="h-11 shrink-0 rounded-xl bg-accent px-4 text-sm font-semibold text-accent-ink">Practise this</button>
          </li>
        ))}
      </ul>
    </div>
  );
}
