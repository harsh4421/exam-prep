import { motion } from 'motion/react';
import Spark from '../../components/ui/Spark';

export type OptionState = 'idle' | 'picked' | 'right' | 'wrong' | 'dim';

export default function OptionButton({ letter, text, state, disabled, onClick }: {
  letter: string; text: string; state: OptionState; disabled?: boolean; onClick: () => void;
}) {
  const ring = {
    idle: 'border-line bg-surface-2/50 hover:border-accent/70 hover:bg-surface-2',
    picked: 'border-accent bg-accent/12',
    right: 'border-ok/70 bg-ok/10',
    wrong: 'border-bad/70 bg-bad/10',
    dim: 'border-line/60 bg-transparent opacity-60',
  }[state];
  const badge = {
    idle: 'bg-surface text-muted',
    picked: 'bg-accent text-accent-ink',
    right: 'bg-ok text-bg',
    wrong: 'bg-bad text-white',
    dim: 'bg-surface text-muted',
  }[state];
  return (
    <motion.button
      type="button"
      disabled={disabled}
      onClick={onClick}
      aria-pressed={state === 'picked' || undefined}
      animate={state === 'wrong' ? { x: [0, -7, 7, -4, 4, 0] } : { x: 0 }}
      transition={{ duration: 0.4 }}
      whileTap={disabled ? undefined : { scale: 0.985 }}
      className={`flex min-h-14 w-full items-center gap-3 rounded-2xl border px-3 py-3 text-left transition-colors disabled:cursor-default ${ring}`}
    >
      <span className={`relative grid h-9 w-9 shrink-0 place-items-center rounded-xl text-sm font-bold ${badge}`}>
        {state === 'right' ? (
          <>
            <motion.svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"
              initial={{ scale: 0.4 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 500, damping: 14 }}>
              <motion.path d="M5 12.5l4.5 4.5L19 7.5" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.3 }} />
            </motion.svg>
            <Spark />
          </>
        ) : state === 'wrong' ? (
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round"><path d="M6 6l12 12M18 6L6 18" /></svg>
        ) : letter}
      </span>
      <span className="min-w-0 flex-1">
        <span className={state === 'right' ? 'hl hl-sweep' : ''}>{text}</span>
        {state === 'right' && <span className="sr-only"> (correct answer)</span>}
        {state === 'wrong' && <span className="sr-only"> (your answer, wrong)</span>}
      </span>
    </motion.button>
  );
}
