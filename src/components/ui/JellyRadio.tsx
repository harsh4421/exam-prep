// Radio group of chips where the chosen one swells and shoulders its neighbours aside.
// Inspired by React Bits "Jelly Radio"; written from scratch for this site.
import { useRef } from 'react';

export type JellyOption<T extends string | number> = { value: T; label: string };

export default function JellyRadio<T extends string | number>({ label, options, value, onChange, className = '' }: {
  label: string; options: JellyOption<T>[]; value: T; onChange: (v: T) => void; className?: string;
}) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const at = options.findIndex((o) => o.value === value);
  const tab = at < 0 ? 0 : at;

  function key(e: React.KeyboardEvent, i: number) {
    const n = options.length;
    const next = { ArrowRight: (i + 1) % n, ArrowDown: (i + 1) % n, ArrowLeft: (i + n - 1) % n, ArrowUp: (i + n - 1) % n, Home: 0, End: n - 1 }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    onChange(options[next].value);
    refs.current[next]?.focus();
  }

  return (
    <div role="radiogroup" aria-label={label} className={`flex flex-wrap items-center gap-1.5 ${className}`}>
      {options.map((o, i) => {
        const on = i === at;
        return (
          <button
            key={String(o.value)}
            ref={(el) => { refs.current[i] = el; }}
            type="button"
            role="radio"
            aria-checked={on}
            tabIndex={i === tab ? 0 : -1}
            onClick={() => onChange(o.value)}
            onKeyDown={(e) => key(e, i)}
            className={`jelly-chip h-11 pointer-fine:h-9 rounded-full text-sm font-semibold ${on ? 'jelly-on bg-accent text-accent-ink' : 'bg-surface-2 text-muted hover:text-text'}`}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}
