// Compact bar-style picker for choosing a module. A real listbox, fully keyboard and screen-reader friendly.
// Inspired by the model picker in React Bits "Prompt Bar"; written from scratch for this site.
import { useEffect, useId, useRef, useState } from 'react';

export default function ModulePicker({ modules, value, onChange, className = '' }: {
  modules: string[]; value: number; onChange: (m: number) => void; className?: string;
}) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(value);
  const wrap = useRef<HTMLDivElement>(null);
  const btn = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const last = modules.length;
  const text = value ? `${value}. ${modules[value - 1] ?? ''}` : 'All modules';

  function show() { setActive(value); setOpen(true); }
  function close(refocus = true) { setOpen(false); if (refocus) btn.current?.focus(); }
  function choose(m: number) { onChange(m); close(); }

  useEffect(() => {
    if (!open) return;
    list.current?.focus();
    const away = (e: PointerEvent) => { if (!wrap.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener('pointerdown', away);
    return () => document.removeEventListener('pointerdown', away);
  }, [open]);

  useEffect(() => {
    if (open) document.getElementById(`${id}-o${active}`)?.scrollIntoView?.({ block: 'nearest' });
  }, [open, active, id]);

  function listKey(e: React.KeyboardEvent) {
    const move = (n: number) => { e.preventDefault(); setActive(Math.max(0, Math.min(last, n))); };
    switch (e.key) {
      case 'ArrowDown': return move(active + 1);
      case 'ArrowUp': return move(active - 1);
      case 'Home': return move(0);
      case 'End': return move(last);
      case 'Enter': case ' ': e.preventDefault(); return choose(active);
      case 'Escape': e.preventDefault(); return close();
      case 'Tab': return close(false);
    }
  }

  return (
    <div ref={wrap} className={`relative ${className}`}>
      <button
        ref={btn}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? `${id}-list` : undefined}
        onClick={() => (open ? close(false) : show())}
        onKeyDown={(e) => { if (!open && ['ArrowDown', 'ArrowUp'].includes(e.key)) { e.preventDefault(); show(); } }}
        className="flex h-11 w-full min-w-0 items-center gap-2.5 rounded-2xl bg-surface-2 px-3 text-left text-sm transition-colors hover:bg-line/50 md:w-auto md:max-w-sm"
      >
        <svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="shrink-0 text-accent"><rect x="3.5" y="3.5" width="7" height="7" rx="1.5" /><rect x="13.5" y="3.5" width="7" height="7" rx="1.5" /><rect x="3.5" y="13.5" width="7" height="7" rx="1.5" /><rect x="13.5" y="13.5" width="7" height="7" rx="1.5" /></svg>
        <span className="min-w-0 truncate"><span className="sr-only">Module: </span>{text}</span>
        <svg aria-hidden="true" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={`ml-auto shrink-0 text-muted transition-transform ${open ? 'rotate-180' : ''}`}><path d="M6 9l6 6 6-6" /></svg>
      </button>
      {open && (
        <ul
          ref={list}
          id={`${id}-list`}
          role="listbox"
          aria-label="Module"
          tabIndex={-1}
          aria-activedescendant={`${id}-o${active}`}
          onKeyDown={listKey}
          className="pick-pop absolute left-0 top-full z-30 mt-2 max-h-72 w-full md:w-[min(92vw,26rem)] overflow-auto rounded-2xl border border-line bg-surface p-1.5 outline-none"
        >
          {Array.from({ length: last + 1 }, (_, m) => (
            <li
              key={m}
              id={`${id}-o${m}`}
              role="option"
              aria-selected={m === value}
              onClick={() => choose(m)}
              onPointerMove={() => setActive(m)}
              className={`flex cursor-pointer items-start gap-2.5 rounded-xl px-3 py-2.5 text-sm ${m === active ? 'bg-surface-2' : ''} ${m === value ? 'font-semibold text-accent' : ''}`}
            >
              <span className="mt-0.5 w-5 shrink-0 text-muted tabular-nums">{m ? `${m}.` : '•'}</span>{' '}
              <span>{m ? modules[m - 1] : 'All modules'}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
