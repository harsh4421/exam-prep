// Submit button: the label folds away, a paper plane folds up and flies off, a tick lands, then it sends.
// Inspired by React Bits "Fold Send"; written from scratch for this site.
// The real action runs when the animation ends, so the plane is never cut short by the next screen.
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { prefersReducedMotion } from '../../lib/motion';

type State = 'idle' | 'folding' | 'flying' | 'sent';

const FOLD_MS = 350;
const FLY_MS = 600;
const RESET_MS = 1200; // if the button is still on screen after sending (for example a reopened dialog), it is ready again

export default function FoldSend({ children, onSend, disabled, className = '' }: {
  children: ReactNode; onSend: () => void; disabled?: boolean; className?: string;
}) {
  const [state, setState] = useState<State>('idle');
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const send = useRef(onSend);
  send.current = onSend;

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  function start() {
    if (disabled || state !== 'idle') return;
    if (prefersReducedMotion()) { send.current(); return; }
    setState('folding');
    timers.current.push(
      setTimeout(() => setState('flying'), FOLD_MS),
      setTimeout(() => { setState('sent'); send.current(); }, FOLD_MS + FLY_MS),
      setTimeout(() => setState('idle'), FOLD_MS + FLY_MS + RESET_MS),
    );
  }

  return (
    <button
      type="button"
      data-state={state}
      aria-busy={state !== 'idle' || undefined}
      disabled={disabled}
      onClick={start}
      className={`fold-send relative inline-flex items-center justify-center gap-2 font-semibold ${className}`}
    >
      <span aria-hidden="true" className="fs-plane">
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M21.5 2.5 10.6 13.4" />
          <path d="M21.5 2.5 14.8 21.5l-4.2-8.1L2.5 9.2z" />
        </svg>
      </span>
      <span className="fs-label">{children}</span>
      <span aria-hidden="true" className="fs-check">
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7" /></svg>
      </span>
      <span role="status" className="sr-only">{state === 'sent' ? 'Sent' : state !== 'idle' ? 'Sending' : ''}</span>
    </button>
  );
}
