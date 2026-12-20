// Small burst of lines when an answer is right. Inspired by React Bits "Click Spark"; written from scratch for this site.
import { motion} from 'motion/react';
import { useReducedMotion } from '../../lib/motion';

export default function Spark({ color = 'var(--hl)' }: { color?: string }) {
  const reduce = useReducedMotion();
  if (reduce) return null;
  return (
    <span aria-hidden="true" className="pointer-events-none absolute inset-0">
      {Array.from({ length: 8 }, (_, i) => {
        const a = (i / 8) * Math.PI * 2;
        return (
          <motion.span
            key={i}
            className="absolute top-1/2 left-1/2 h-[3px] w-2.5 rounded-full"
            style={{ background: color, rotate: `${(a * 180) / Math.PI}deg`, originX: 0 }}
            initial={{ x: 0, y: 0, opacity: 1, scaleX: 1 }}
            animate={{ x: Math.cos(a) * 26, y: Math.sin(a) * 26, opacity: 0, scaleX: 0.3 }}
            transition={{ duration: 0.55, ease: 'easeOut' }}
          />
        );
      })}
    </span>
  );
}
