// A signature that writes itself in ink once it scrolls into view. Used as the sign-off after a mock exam.
// Inspired by React Bits Pro "Signature"; written from scratch for this site.
// The letters are drawn as moving outlines, then fill in, then a flourish underlines them. Reduced motion shows it finished.
import { useInView } from 'motion/react';
import { useRef } from 'react';
import { prefersReducedMotion } from '../../lib/motion';

export default function Signature({ text = 'sprint', className = '' }: { text?: string; className?: string }) {
  const ref = useRef<SVGSVGElement>(null);
  const seen = useInView(ref, { once: true, amount: 0.6 });
  const state = prefersReducedMotion() ? 'done' : seen ? 'writing' : 'waiting';
  return (
    <svg
      ref={ref} viewBox="0 0 280 100" role="img" aria-label={`Signed, ${text}`}
      className={`signature ${className}`} data-state={state} fill="none"
    >
      <text x="14" y="64" className="sig-text" fontSize="66">{text}</text>
      <path className="sig-swash" pathLength="1" d="M18 80C70 90 150 88 252 70" />
      <circle className="sig-dot" cx="262" cy="62" r="3.4" />
    </svg>
  );
}
