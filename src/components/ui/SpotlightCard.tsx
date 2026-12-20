// Card with a pointer-following glow and a gentle tilt on devices that hover.
// Inspired by React Bits "Spotlight Card" and "Tilted Card"; written from scratch for this site.
import { motion, useMotionValue, useSpring } from 'motion/react';
import { useReducedMotion } from '../../lib/motion';
import { useRef, type ReactNode } from 'react';

const canHover = () => typeof window !== 'undefined' && !!window.matchMedia?.('(hover: hover) and (pointer: fine)').matches;

export default function SpotlightCard({ children, className = '' }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const rx = useSpring(useMotionValue(0), { stiffness: 200, damping: 20 });
  const ry = useSpring(useMotionValue(0), { stiffness: 200, damping: 20 });
  const tilt = !reduce && canHover();

  function move(e: React.PointerEvent) {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const x = e.clientX - r.left, y = e.clientY - r.top;
    el.style.setProperty('--mx', `${x}px`);
    el.style.setProperty('--my', `${y}px`);
    if (tilt) {
      const amp = 6 * Math.min(1, 440 / r.width); // big tiles tilt less so they don't look skewed
      rx.set(((y / r.height) - 0.5) * -amp);
      ry.set(((x / r.width) - 0.5) * amp);
    }
  }
  function leave() { rx.set(0); ry.set(0); }

  return (
    <motion.div
      ref={ref}
      onPointerMove={move}
      onPointerLeave={leave}
      whileTap={{ scale: 0.98 }}
      style={{ rotateX: rx, rotateY: ry, transformPerspective: 900 }}
      data-bento=""
      className={`bento-tile group relative overflow-hidden rounded-3xl border border-line bg-surface/80 backdrop-blur-sm ${className}`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{ background: 'radial-gradient(420px circle at var(--mx, 50%) var(--my, 50%), color-mix(in srgb, var(--accent) 16%, transparent), transparent 60%)' }}
      />
      <div aria-hidden="true" className="glare pointer-events-none absolute inset-0" />
      <div className="relative h-full">{children}</div>
    </motion.div>
  );
}
