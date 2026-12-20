// Number that counts up when it appears. Inspired by React Bits "Count Up"; written from scratch for this site.
import { animate, useInView} from 'motion/react';
import { useReducedMotion } from '../../lib/motion';
import { useEffect, useRef, useState } from 'react';

export default function CountUp({ to, duration = 1, suffix = '' }: { to: number; duration?: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const reduce = useReducedMotion();
  const [n, setN] = useState(reduce ? to : 0);
  useEffect(() => {
    if (!inView) return;
    if (reduce) return setN(to);
    const c = animate(0, to, { duration, ease: [0.2, 0.7, 0.2, 1], onUpdate: (v) => setN(Math.round(v)) });
    return () => c.stop();
  }, [inView, to, duration, reduce]);
  return <span ref={ref} className="tabular-nums">{n}{suffix}</span>;
}
