import type { MockState } from '../../lib/storage';

export default function Palette({ state, onGo }: { state: MockState; onGo: (i: number) => void }) {
  return (
    <div>
      <div className="grid grid-cols-5 gap-2">
        {state.ids.map((k, i) => {
          const answered = k in state.ans, flagged = state.flags.includes(k), current = i === state.pos;
          const label = `Question ${i + 1}: ${answered ? 'answered' : 'not answered'}${flagged ? ', flagged for review' : ''}${current ? ', current' : ''}`;
          return (
            <button
              key={k}
              type="button"
              onClick={() => onGo(i)}
              aria-label={label}
              aria-current={current || undefined}
              className={`relative h-11 rounded-xl text-sm font-semibold tabular-nums transition-colors ${answered ? 'bg-accent text-accent-ink' : 'bg-surface-2 text-muted hover:text-text'} ${current ? 'ring-2 ring-text ring-offset-2 ring-offset-surface' : ''}`}
            >
              {i + 1}
              {flagged && <span aria-hidden="true" className="absolute -top-1 -right-1 h-3 w-3 rounded-full border-2 border-surface bg-hl" />}
            </button>
          );
        })}
      </div>
      <ul className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
        <li className="flex items-center gap-1.5"><span className="h-3 w-3 rounded bg-accent" />Answered</li>
        <li className="flex items-center gap-1.5"><span className="h-3 w-3 rounded bg-surface-2 ring-1 ring-line" />Not answered</li>
        <li className="flex items-center gap-1.5"><span className="h-3 w-3 rounded-full bg-hl" />Flagged</li>
      </ul>
    </div>
  );
}
