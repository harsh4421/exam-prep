// Tick-ring dial with a comet that streaks behind a bright head. Shows how much of something is done.
// Inspired by React Bits "Comet Dial"; written from scratch for this site.
import { animate } from 'motion/react';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { prefersReducedMotion } from '../../lib/motion';
import { START, SWEEP, arcPath, cometSegments, headAngle, litTicks, polar } from './cometMath';

const TICKS = 36;

export default function CometDial({ value, size = 72, label, color = 'var(--accent)', children }: {
  value: number; size?: number; label: string; color?: string; children?: ReactNode;
}) {
  const target = Math.max(0, Math.min(1, Number.isFinite(value) ? value : 0));
  const [v, setV] = useState(prefersReducedMotion() ? target : 0);
  const cur = useRef(v);

  useEffect(() => {
    if (prefersReducedMotion()) { cur.current = target; setV(target); return; }
    const c = animate(cur.current, target, { duration: 1.1, ease: [0.2, 0.7, 0.2, 1], onUpdate: (x) => { cur.current = x; setV(x); } });
    return () => c.stop();
  }, [target]);

  const small = size < 56;
  const sw = small ? 6 : 4.5;
  const lit = litTicks(v, TICKS);
  const [hx, hy] = polar(50, 50, 45, headAngle(v));

  return (
    <div className="relative grid shrink-0 place-items-center" style={{ width: size, height: size }} role="img" aria-label={label}>
      <svg viewBox="0 0 100 100" width={size} height={size} overflow="visible" aria-hidden="true">
        <path d={arcPath(50, 50, 45, START, START + SWEEP)} fill="none" stroke="var(--line)" strokeWidth={sw} strokeLinecap="round" />
        {cometSegments(v).map((s, i) => (
          <path key={i} d={arcPath(50, 50, 45, s.from, s.to)} fill="none" stroke={color} strokeWidth={sw} strokeOpacity={s.opacity} />
        ))}
        {!small && Array.from({ length: TICKS }, (_, i) => {
          const a = START + (i / (TICKS - 1)) * SWEEP;
          const [x1, y1] = polar(50, 50, 33, a);
          const [x2, y2] = polar(50, 50, i % 5 === 0 ? 39 : 37, a);
          const on = i < lit;
          return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} strokeLinecap="round" strokeWidth={1.6} stroke={on ? color : 'var(--line)'} strokeOpacity={on ? 0.45 + 0.55 * (i / Math.max(1, lit)) : 1} />;
        })}
        {v > 0 && (
          <>
            <circle cx={hx} cy={hy} r={small ? 8 : 8.5} fill={color} fillOpacity={0.28} />
            <circle cx={hx} cy={hy} r={small ? 4.2 : 3.6} fill="var(--text)" />
          </>
        )}
      </svg>
      <div className="absolute inset-0 grid place-items-center text-xs font-semibold">{children}</div>
    </div>
  );
}
