import { setCalm, useCalm } from '../lib/motion';

// Calm mode: stops the moving background, the logo's crackle, the cursor dot and every animation. Saved on this device.
export default function CalmToggle() {
  const calm = useCalm();
  return (
    <button
      type="button"
      onClick={() => setCalm(!calm)}
      aria-pressed={calm}
      aria-label="Calm mode: stop animations"
      title={calm ? 'Calm mode is on: animations are off' : 'Calm mode: turn animations off'}
      className={`grid h-11 w-11 place-items-center rounded-xl border bg-surface/70 backdrop-blur transition-colors ${calm ? 'border-accent text-accent' : 'border-line text-muted hover:text-text'}`}
    >
      {calm ? (
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M3 12h18" /><path d="M3 7h18" opacity="0.4" /><path d="M3 17h18" opacity="0.4" /></svg>
      ) : (
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M3 12c2-3 4-3 6 0s4 3 6 0 4-3 6 0" /><path d="M3 7c2-3 4-3 6 0s4 3 6 0 4-3 6 0" opacity="0.4" /><path d="M3 17c2-3 4-3 6 0s4 3 6 0 4-3 6 0" opacity="0.4" /></svg>
      )}
    </button>
  );
}
