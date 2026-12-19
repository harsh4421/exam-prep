// Press and hold to confirm, with a fill that shows progress. Inspired by the hold-button idea on
// recent.design / React Bits micro-interactions; written from scratch for this site.
// Keyboard and screen-reader activation (a click with no pointer) completes immediately.
import { useEffect, useRef, useState, type ReactNode } from 'react';

export default function HoldButton({ children, onComplete, ms = 700, className = '' }: {
  children: ReactNode; onComplete: () => void; ms?: number; className?: string;
}) {
  const [holding, setHolding] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const done = useRef(onComplete);
  done.current = onComplete;

  const stop = () => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
    setHolding(false);
  };
  useEffect(() => stop, []);

  return (
    <button
      type="button"
      className={`relative overflow-hidden select-none ${className}`}
      style={{ touchAction: 'manipulation' }}
      onPointerDown={() => {
        stop();
        setHolding(true);
        timer.current = setTimeout(() => { timer.current = null; setHolding(false); done.current(); }, ms);
      }}
      onPointerUp={stop}
      onPointerLeave={stop}
      onPointerCancel={stop}
      onContextMenu={(e) => e.preventDefault()}
      onClick={(e) => { if (e.detail === 0) done.current(); }}
    >
      <span
        aria-hidden="true"
        className="absolute inset-0 origin-left bg-white/30"
        style={{ transform: `scaleX(${holding ? 1 : 0})`, transition: holding ? `transform ${ms}ms linear` : 'transform 0.2s ease-out' }}
      />
      <span className="relative">{children}</span>
    </button>
  );
}
