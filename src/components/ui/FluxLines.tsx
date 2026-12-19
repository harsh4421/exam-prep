// Glowing flux lines drifting through a churning field; the cursor acts as a magnet that curls and brightens them.
// Inspired by React Bits "Flux Lines"; written from scratch for this site.
// Reduced motion gets one still frame. Pauses when the tab is hidden. Colours come from the palette.
import { useEffect, useRef } from 'react';
import { probeColor as probe, type RGB } from '../../lib/color';
import { prefersReducedMotion } from '../../lib/motion';

type P = { x: number; y: number; age: number; life: number; sp: number; mix: number; boost: number; tr: number[] };

const REACH = 210;
const TRAIL = 60; // points kept per streak
const CHUNKS = 8; // a streak is drawn as this many strokes, brighter towards the head

export default function FluxLines({ intensity = 1 }: { intensity?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const still = prefersReducedMotion();
    let w = 0, h = 0, raf = 0, t = 0, idle: ReturnType<typeof setTimeout> | undefined;
    let A: RGB = [143, 124, 255], B: RGB = [61, 180, 255], dark = true;
    const mouse = { x: -9999, y: -9999, on: false };
    let ps: P[] = [];

    const colors = () => { A = probe('var(--accent)'); B = probe('var(--info)'); const bg = probe('var(--bg)'); dark = bg[0] + bg[1] + bg[2] < 384; };
    const spawn = (): P => {
      const x = Math.random() * w, y = Math.random() * h;
      const life = 110 + Math.random() * 140;
      return { x, y, age: Math.random() * life, life, sp: 1.2 + Math.random() * 1.4, mix: Math.random(), boost: 0, tr: [x, y] };
    };
    const field = (x: number, y: number) =>
      (Math.sin(x * 0.0042 + t * 0.21) + Math.cos(y * 0.0051 - t * 0.17) + Math.sin((x + y) * 0.0029 + t * 0.11) + Math.cos((x - y) * 0.0035 - t * 0.09)) * 1.35;

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      w = window.innerWidth; h = window.innerHeight;
      canvas!.width = Math.round(w * dpr); canvas!.height = Math.round(h * dpr);
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      ps = Array.from({ length: Math.round((w < 640 ? 20 : 36) * intensity) }, spawn);
      if (still) paintStill();
    }

    function step(p: P) {
      let a = field(p.x, p.y), boost = 0;
      if (mouse.on) {
        const dx = p.x - mouse.x, dy = p.y - mouse.y, d = Math.hypot(dx, dy);
        if (d < REACH) {
          boost = 1 - d / REACH;
          const tangent = Math.atan2(dy, dx) + Math.PI / 2;
          const diff = Math.atan2(Math.sin(tangent - a), Math.cos(tangent - a));
          a += diff * Math.min(0.9, boost * 1.1); // curl round the cursor
        }
      }
      p.boost = boost;
      p.x += Math.cos(a) * p.sp * (1 + boost * 1.6);
      p.y += Math.sin(a) * p.sp * (1 + boost * 1.6);
      p.age += 1;
      p.tr.push(p.x, p.y);
      if (p.tr.length > TRAIL * 2) p.tr.splice(0, 2);
      if (p.age > p.life || p.x < -40 || p.x > w + 40 || p.y < -40 || p.y > h + 40) Object.assign(p, spawn(), { age: 0 });
    }

    // The tail fades out behind a bright head; the whole streak fades in and out over its life.
    function draw(p: P, strength: number) {
      const env = Math.sin(Math.PI * Math.min(1, p.age / p.life));
      const peak = Math.min(1, env * (0.75 + p.boost * 1.2)) * strength;
      if (peak < 0.02) return;
      const c = [0, 1, 2].map((i) => Math.round(A[i] + (B[i] - A[i]) * p.mix)).join(',');
      const pts = p.tr.length / 2;
      if (pts < 3) return;
      const lw = 1.5 + p.boost * 1.6;
      ctx!.lineCap = 'round'; ctx!.lineJoin = 'round';
      for (let i = 0; i < CHUNKS; i++) {
        const from = Math.floor((i * (pts - 1)) / CHUNKS), to = Math.floor(((i + 1) * (pts - 1)) / CHUNKS);
        if (to <= from) continue;
        const k = (i + 1) / CHUNKS;
        const alpha = peak * Math.pow(k, 1.7);
        const path = new Path2D();
        path.moveTo(p.tr[from * 2], p.tr[from * 2 + 1]);
        for (let j = from + 1; j <= to; j++) path.lineTo(p.tr[j * 2], p.tr[j * 2 + 1]);
        if (k > 0.6) { ctx!.strokeStyle = `rgba(${c},${alpha * 0.2})`; ctx!.lineWidth = lw * 5; ctx!.stroke(path); }
        ctx!.strokeStyle = `rgba(${c},${alpha})`; ctx!.lineWidth = lw * (0.35 + 0.65 * k);
        ctx!.stroke(path);
      }
    }

    function frame() {
      t += 0.016;
      ctx!.clearRect(0, 0, w, h);
      ctx!.globalCompositeOperation = dark ? 'lighter' : 'source-over';
      for (const p of ps) { step(p); draw(p, 1); }
    }

    function paintStill() {
      ctx!.clearRect(0, 0, w, h);
      ctx!.globalCompositeOperation = dark ? 'lighter' : 'source-over';
      for (let i = 0; i < TRAIL + 20; i++) { t += 0.004; for (const p of ps) step(p); }
      for (const p of ps) draw(p, 0.7);
    }

    function loop() { raf = requestAnimationFrame(loop); if (!document.hidden) frame(); }

    const move = (e: PointerEvent) => {
      mouse.x = e.clientX; mouse.y = e.clientY; mouse.on = true;
      clearTimeout(idle); idle = setTimeout(() => { mouse.on = false; }, 2200);
    };
    const theme = new MutationObserver(() => { colors(); ctx.clearRect(0, 0, w, h); if (still) paintStill(); });

    colors(); resize();
    window.addEventListener('resize', resize);
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    if (!still) { window.addEventListener('pointermove', move, { passive: true }); loop(); }
    return () => {
      cancelAnimationFrame(raf); clearTimeout(idle); theme.disconnect();
      window.removeEventListener('resize', resize); window.removeEventListener('pointermove', move);
    };
  }, [intensity]);

  return <canvas ref={ref} aria-hidden="true" className="pointer-events-none fixed inset-0 h-full w-full" style={{ zIndex: -1, opacity: 0.3 + 0.55 * Math.min(1, intensity) }} />;
}
