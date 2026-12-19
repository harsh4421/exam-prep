import { useState } from 'react';
import { LEVEL } from './QuestionCard';

export default function Filters({ modules, mod, diff, onMod, onDiff, showLevel = true }: {
  modules: string[]; mod: number; diff: number; onMod: (m: number) => void; onDiff: (d: number) => void; showLevel?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const summary = [mod ? `Module ${mod}` : 'All modules', showLevel ? (diff ? LEVEL[diff as 1 | 2 | 3] : 'All levels') : null].filter(Boolean).join(', ');
  return (
    <div className="rounded-2xl border border-line bg-surface/70 backdrop-blur-sm">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="flex h-12 w-full items-center justify-between px-4 text-sm md:hidden"
      >
        <span><span className="font-semibold">Filters</span> <span className="text-muted">· {summary}</span></span>
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" className={`transition-transform ${open ? 'rotate-180' : ''}`}><path d="M6 9l6 6 6-6" /></svg>
      </button>
      <div className={`${open ? 'flex' : 'hidden'} flex-col gap-3 px-4 pb-4 md:flex md:flex-row md:items-center md:p-3`}>
        <label className="flex flex-1 flex-col gap-1 text-sm md:flex-row md:items-center md:gap-3">
          <span className="text-muted">Module</span>
          <select
            value={mod}
            onChange={(e) => onMod(+e.target.value)}
            className="h-11 w-full min-w-0 rounded-xl border border-line bg-surface-2 px-3 text-text md:w-auto md:max-w-md"
          >
            <option value={0}>All modules</option>
            {modules.map((n, i) => <option key={i} value={i + 1}>{i + 1}. {n}</option>)}
          </select>
        </label>
        {showLevel && (
          <div role="radiogroup" aria-label="Level" className="grid grid-cols-4 gap-1 rounded-xl bg-surface-2 p-1">
            {[0, 1, 2, 3].map((d) => (
              <button
                key={d}
                type="button"
                role="radio"
                aria-checked={diff === d}
                onClick={() => onDiff(d)}
                className={`h-9 rounded-lg px-3 text-sm font-semibold transition-colors ${diff === d ? 'bg-accent text-accent-ink' : 'text-muted hover:text-text'}`}
              >
                {d ? LEVEL[d as 1 | 2 | 3] : 'All'}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
