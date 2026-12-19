import { MotionConfig, MotionGlobalConfig } from 'motion/react';
import { useEffect, useState, type ReactNode } from 'react';

const query = '(prefers-reduced-motion: reduce)';
const prefersReduced = () => typeof window !== 'undefined' && !!window.matchMedia?.(query).matches;

// When the device asks for reduced motion, every Motion animation (including widths,
// heights and SVG strokes, which reducedMotion="user" alone leaves running) jumps to its end.
export default function MotionPrefs({ children }: { children: ReactNode }) {
  const [reduce, setReduce] = useState(prefersReduced);
  MotionGlobalConfig.skipAnimations = reduce;
  useEffect(() => {
    const mq = window.matchMedia?.(query);
    if (!mq) return;
    const on = () => setReduce(mq.matches);
    mq.addEventListener?.('change', on);
    return () => mq.removeEventListener?.('change', on);
  }, []);
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
