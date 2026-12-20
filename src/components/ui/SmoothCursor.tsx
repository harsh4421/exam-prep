// A small, calm dot that glides after the mouse pointer: no trails, no lines, no bounce.
// It is added to the normal cursor, never replaces it, and only runs with a mouse and without reduced motion.
// Over links and buttons it shrinks so it never covers what you are about to click.
// When the dot has caught up with the pointer the animation stops completely.
import { useEffect, useRef } from 'react';
import { useReducedMotion } from '../../lib/motion';
import { follow, isInteractive } from './cursorMath';

export default function SmoothCursor() {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();

  useEffect(() => {
    const dot = ref.current;
    const fine = window.matchMedia?.('(hover: hover) and (pointer: fine)')?.matches;
    if (!dot || !fine || reduce) return;

    let x = 0, y = 0, tx = 0, ty = 0, raf = 0, last = 0, shown = false;

    function frame(now: number) {
      const ms = Math.min(100, now - last);
      last = now;
      x = follow(x, tx, ms); y = follow(y, ty, ms);
      dot!.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      if (Math.abs(tx - x) < 0.1 && Math.abs(ty - y) < 0.1) { raf = 0; return; } // caught up: stop
      raf = requestAnimationFrame(frame);
    }

    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      tx = e.clientX; ty = e.clientY;
      dot.dataset.small = isInteractive(e.target as Element) ? 'true' : 'false';
      if (!shown) { x = tx; y = ty; shown = true; dot.style.opacity = '1'; }
      if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); }
    };
    const leave = () => { shown = false; dot.style.opacity = '0'; };

    window.addEventListener('pointermove', move, { passive: true });
    document.documentElement.addEventListener('pointerleave', leave);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', move);
      document.documentElement.removeEventListener('pointerleave', leave);
      dot.style.opacity = '0'; // hidden again if Calm mode is switched on
    };
  }, [reduce]);

  return (
    <div ref={ref} aria-hidden="true" className="calm-dot" style={{ opacity: 0 }}>
      <span />
    </div>
  );
}
