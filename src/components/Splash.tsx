// Opening screen: "sprint." assembles itself out of particles while the subjects load, then fades into the page.
// Inspired by React Bits Pro "Particle Text"; written from scratch for this site.
// Shown once per visit and only on the home page (a shared link to a subject opens straight away), skipped with reduced motion or Calm mode, skippable by click or key, and it never waits longer than the data needs
// (a short minimum so the word can form, a hard maximum so a slow connection is never held up).
import { useEffect, useRef, useState } from 'react';
import { probeColor } from '../lib/color';
import { useSubjects } from '../lib/data';
import { prefersReducedMotion } from '../lib/motion';
import { spring } from './ui/cursorMath';
import { sampleTargets, splashDone } from './ui/splashMath';

const MIN_MS = 1100;
const MAX_MS = 2600;
const SEEN = 'sprint:splash';

type Part = { tx: number; ty: number; x: { x: number; v: number }; y: { x: number; v: number }; c: number; r: number };

/** The home page is the only place the splash plays. */
export function isHomeHash(hash: string) {
  return hash === '' || hash === '#' || hash === '#/';
}

function alreadySeen() {
  try { return sessionStorage.getItem(SEEN) === '1'; } catch { return false; }
}

export default function Splash() {
  const [show, setShow] = useState(() => isHomeHash(window.location.hash) && !alreadySeen() && !prefersReducedMotion());
  const [leaving, setLeaving] = useState(false);
  const { status } = useSubjects();
  const ready = status !== 'loading';
  const readyRef = useRef(ready);
  readyRef.current = ready;
  const canvas = useRef<HTMLCanvasElement>(null);
  const leave = useRef<() => void>(() => {});

  useEffect(() => {
    if (!show) return;
    try { sessionStorage.setItem(SEEN, '1'); } catch { /* private mode: it just shows again next time */ }
    const cv = canvas.current;
    const ctx = cv?.getContext('2d');
    let raf = 0, done = false, start = performance.now(), last = performance.now();
    const mouse = { x: -999, y: -999 };
    let parts: Part[] = [];
    let cols: string[] = [];

    const finish = () => { if (done) return; done = true; cancelAnimationFrame(raf); setLeaving(true); setTimeout(() => setShow(false), 450); };
    leave.current = finish;

    async function build() {
      if (!cv || !ctx) return;
      const w = window.innerWidth, h = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cols = [probeColor('var(--accent)'), probeColor('var(--info)'), probeColor('var(--pink)')].map((c) => c.join(','));
      try { await document.fonts.load('800 100px "Bricolage Grotesque"'); } catch { /* falls back to the system font */ }

      const size = Math.min(w * 0.3, 230);
      const off = document.createElement('canvas');
      off.width = w; off.height = Math.ceil(size * 1.5);
      const o = off.getContext('2d');
      if (!o) { finish(); return; }
      o.font = `800 ${size}px "Bricolage Grotesque", system-ui, sans-serif`;
      o.textAlign = 'center'; o.textBaseline = 'middle'; o.fillStyle = '#000';
      o.fillText('sprint.', w / 2, off.height / 2);
      const step = w < 640 ? 5 : 4;
      const pts = sampleTargets(o.getImageData(0, 0, off.width, off.height).data, off.width, off.height, step);
      const top = (h - off.height) / 2;
      parts = pts.map(([px, py]) => ({
        tx: px, ty: py + top,
        x: { x: Math.random() * w, v: 0 }, y: { x: Math.random() * h, v: 0 },
        c: Math.max(0, Math.min(2, Math.floor(((px / off.width - 0.2) / 0.6) * 3))), // accent, info, pink across the word
        r: 1 + Math.random() * 1.1,
      }));
      start = last = performance.now();
      loop();
    }

    function loop() {
      raf = requestAnimationFrame(loop);
      const now = performance.now();
      const t = now - start;
      const steps = Math.min(5, Math.max(1, Math.round((now - last) / 16.7))); // same speed on slow screens
      last = now;
      if (splashDone({ elapsed: t, ready: readyRef.current, min: MIN_MS, max: MAX_MS })) { finish(); return; }
      const w = window.innerWidth, h = window.innerHeight;
      ctx!.clearRect(0, 0, w, h);
      for (const p of parts) {
        let tx = p.tx, ty = p.ty;
        const dx = p.x.x - mouse.x, dy = p.y.x - mouse.y, d = Math.hypot(dx, dy);
        if (d < 90) { const k = (90 - d) / 90; tx += (dx / (d || 1)) * k * 70; ty += (dy / (d || 1)) * k * 70; } // scatter from the cursor
        for (let i = 0; i < steps; i++) { p.x = spring(p.x, tx, 0.07, 0.84); p.y = spring(p.y, ty, 0.07, 0.84); }
        ctx!.fillStyle = `rgb(${cols[p.c]})`;
        ctx!.beginPath(); ctx!.arc(p.x.x, p.y.x, p.r, 0, 6.2832); ctx!.fill();
      }
    }

    const move = (e: PointerEvent) => { mouse.x = e.clientX; mouse.y = e.clientY; };
    const key = () => finish();
    window.addEventListener('pointermove', move, { passive: true });
    window.addEventListener('keydown', key);
    void build();
    return () => { done = true; cancelAnimationFrame(raf); window.removeEventListener('pointermove', move); window.removeEventListener('keydown', key); };
  }, [show]);

  if (!show) return null;
  return (
    <div
      role="status"
      aria-label="Loading sprint"
      onClick={() => leave.current()}
      className="fixed inset-0 grid place-items-center bg-bg transition-opacity duration-500"
      style={{ zIndex: 100, opacity: leaving ? 0 : 1, cursor: 'pointer' }}
    >
      <canvas ref={canvas} aria-hidden="true" className="absolute inset-0 h-full w-full" />
      <p className="absolute bottom-10 text-sm text-muted">Getting your questions ready · click to skip</p>
    </div>
  );
}
