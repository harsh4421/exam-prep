// A springy, tapered trail that follows the mouse and thins out over links and buttons.
// Inspired by React Bits Pro "Smooth Cursor"; written from scratch for this site.
// It is added to the normal cursor, never replaces it, and only runs with a mouse and without reduced motion.
// When the pointer is still the animation stops completely.
import { useEffect, useRef } from 'react';
import { probeColor, type RGB } from '../../lib/color';
import { prefersReducedMotion } from '../../lib/motion';
import { isInteractive, spring, trailWidth } from './cursorMath';

const N = 24;
const CHUNKS = 6;

export default function SmoothCursor() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    const fine = window.matchMedia?.('(hover: hover) and (pointer: fine)')?.matches;
    if (!canvas || !ctx || !fine || prefersReducedMotion()) return;

    let w = 0, h = 0, raf = 0, still = 0, thin = 1, thinTarget = 1, shown = false, last = performance.now();
    let color: RGB = [143, 124, 255];
    const target = { x: 0, y: 0 };
    const xs = Array.from({ length: N }, () => ({ x: 0, v: 0 }));
    const ys = Array.from({ length: N }, () => ({ x: 0, v: 0 }));

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth; h = window.innerHeight;
      canvas!.width = Math.round(w * dpr); canvas!.height = Math.round(h * dpr);
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function frame() {
      let motion = 0;
      thin += (thinTarget - thin) * 0.18;
      const now = performance.now();
      const steps = Math.min(6, Math.max(1, Math.round((now - last) / 16.7))); // same feel at any frame rate
      last = now;
      for (let n = 0; n < steps; n++) {
        xs[0] = spring(xs[0], target.x, 0.32, 0.6); ys[0] = spring(ys[0], target.y, 0.32, 0.6);
        for (let i = 1; i < N; i++) {
          xs[i] = spring(xs[i], xs[i - 1].x, 0.3, 0.62); ys[i] = spring(ys[i], ys[i - 1].x, 0.3, 0.62);
        }
      }
      for (let i = 0; i < N; i++) motion += Math.abs(xs[i].v) + Math.abs(ys[i].v);

      ctx!.clearRect(0, 0, w, h);
      ctx!.lineCap = 'round'; ctx!.lineJoin = 'round';
      const c = color.join(',');
      for (let k = 0; k < CHUNKS; k++) {
        const from = Math.floor((k * (N - 1)) / CHUNKS), to = Math.floor(((k + 1) * (N - 1)) / CHUNKS);
        const path = new Path2D();
        path.moveTo(xs[from].x, ys[from].x);
        for (let i = from + 1; i <= to; i++) path.lineTo(xs[i].x, ys[i].x);
        const mid = (from + to) / 2;
        ctx!.strokeStyle = `rgba(${c},${0.55 * (1 - mid / N)})`;
        ctx!.lineWidth = trailWidth(mid, N, thin) * 2.2;
        ctx!.stroke(path);
        ctx!.strokeStyle = `rgba(${c},${0.95 * (1 - mid / N)})`;
        ctx!.lineWidth = trailWidth(mid, N, thin);
        ctx!.stroke(path);
      }

      still = motion < 0.05 ? still + 1 : 0;
      if (still > 20) { raf = 0; ctx!.clearRect(0, 0, w, h); return; } // pointer at rest: stop drawing
      raf = requestAnimationFrame(frame);
    }

    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      target.x = e.clientX; target.y = e.clientY;
      thinTarget = isInteractive(e.target as Element) ? 0.35 : 1;
      if (!shown) { xs.forEach((s) => { s.x = e.clientX; s.v = 0; }); ys.forEach((s) => { s.x = e.clientY; s.v = 0; }); shown = true; }
      still = 0;
      if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); }
    };
    const leave = () => { shown = false; };
    const theme = new MutationObserver(() => { color = probeColor('var(--accent)'); });

    color = probeColor('var(--accent)'); resize();
    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', move, { passive: true });
    document.documentElement.addEventListener('pointerleave', leave);
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    return () => {
      cancelAnimationFrame(raf); theme.disconnect();
      window.removeEventListener('resize', resize); window.removeEventListener('pointermove', move);
      document.documentElement.removeEventListener('pointerleave', leave);
    };
  }, []);

  return <canvas ref={ref} aria-hidden="true" className="pointer-events-none fixed inset-0 h-full w-full" style={{ zIndex: 60 }} />;
}
