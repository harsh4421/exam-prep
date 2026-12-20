// The sprint mark (a rounded square holding an S) drawn as a living lightning outline.
// Inspired by React Bits "Electric Logo"; written from scratch for this site.
// Three layers: a soft glow, jittering arcs (SVG turbulence that re-rolls several times a second) and a crisp core.
import { useEffect, useId, useRef } from 'react';
import { useReducedMotion } from '../../lib/motion';

const BOX = { x: 6, y: 6, width: 52, height: 52, rx: 15 };
const LETTER = 'M44 23C42 17 37 14.5 32 14.5C25.5 14.5 21.5 18.5 22 23.5C22.6 29.5 28.5 30.5 33 32C38.5 33.8 43.5 36.5 42.5 42C41.6 47.5 36.5 50 31.5 50C25.5 50 21 47 19.5 41';

export default function ElectricLogo({ size = 40, live = true, decorative = false, className = '' }: {
  size?: number; live?: boolean; decorative?: boolean; className?: string;
}) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const turbA = useRef<SVGFETurbulenceElement>(null);
  const turbB = useRef<SVGFETurbulenceElement>(null);
  const reduce = useReducedMotion();

  useEffect(() => {
    if (!live || reduce) return;
    let n = 0;
    const t = setInterval(() => { if (document.hidden) return; n++; turbA.current?.setAttribute('seed', String(n % 97)); turbB.current?.setAttribute('seed', String((n * 7 + 40) % 97)); }, 85);
    return () => clearInterval(t);
  }, [live, reduce]);

  const shapes = (
    <>
      <rect {...BOX} />
      <path d={LETTER} />
    </>
  );

  return (
    <svg
      viewBox="-8 -8 80 80" width={size} height={size} fill="none" strokeLinecap="round" strokeLinejoin="round" overflow="visible"
      className={`elogo ${className}`}
      {...(decorative ? { 'aria-hidden': true } : { role: 'img', 'aria-label': 'sprint' })}
    >
      <defs>
        <filter id={`g${uid}`} x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="3" /></filter>
        <filter id={`d${uid}`} x="-20%" y="-20%" width="140%" height="140%">
          <feTurbulence ref={turbA} type="fractalNoise" baseFrequency="0.05" numOctaves="2" seed="3" result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="8" xChannelSelector="R" yChannelSelector="G" />
        </filter>
        <filter id={`e${uid}`} x="-20%" y="-20%" width="140%" height="140%">
          <feTurbulence ref={turbB} type="fractalNoise" baseFrequency="0.09" numOctaves="1" seed="11" result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="6" xChannelSelector="G" yChannelSelector="R" />
        </filter>
      </defs>
      <g stroke="var(--accent)" strokeWidth="6" opacity="0.6" filter={`url(#g${uid})`}>{shapes}</g>
      <g stroke="var(--accent-hover)" strokeWidth="1.8" filter={`url(#d${uid})`}>{shapes}</g>
      <g stroke="var(--text)" strokeWidth="1" opacity="0.8" filter={`url(#e${uid})`}>{shapes}</g>
      <g stroke="var(--core)" strokeWidth="2.6">{shapes}</g>
    </svg>
  );
}
