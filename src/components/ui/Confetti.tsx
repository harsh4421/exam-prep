// Short paper-confetti fall for great mock scores. Lightweight DOM pieces, no canvas or library.
import { motion} from 'motion/react';
import { useReducedMotion } from '../../lib/motion';
import { useMemo } from 'react';

const COLORS = ['var(--hl)', 'var(--accent)', 'var(--ok)', 'var(--pink)', 'var(--info)'];

export default function Confetti({ count = 44 }: { count?: number }) {
  const reduce = useReducedMotion();
  const pieces = useMemo(() => Array.from({ length: count }, (_, i) => ({
    x: Math.random() * 100, delay: Math.random() * 0.4, rot: Math.random() * 720 - 360,
    drift: Math.random() * 30 - 15, w: 6 + Math.random() * 6, color: COLORS[i % COLORS.length], dur: 1.6 + Math.random() * 1.2,
  })), [count]);
  if (reduce) return null;
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-50 overflow-hidden">
      {pieces.map((p, i) => (
        <motion.span
          key={i}
          className="absolute top-0 block rounded-[2px]"
          style={{ left: `${p.x}%`, width: p.w, height: p.w * 0.45, background: p.color }}
          initial={{ y: -20, x: 0, rotate: 0, opacity: 1 }}
          animate={{ y: '105vh', x: p.drift * 4, rotate: p.rot, opacity: [1, 1, 0.8] }}
          transition={{ duration: p.dur, delay: p.delay, ease: [0.25, 0.4, 0.5, 1] }}
        />
      ))}
    </div>
  );
}
