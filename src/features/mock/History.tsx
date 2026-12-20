// Line of past mock scores (percent), oldest to newest. One series: no legend; hover/focus shows each point.
import { useEffect, useRef, useState } from 'react';
import type { MockRecord } from '../../lib/storage';

const H = 180, PAD = { l: 44, r: 12, t: 12, b: 24 };

export default function History({ mocks }: { mocks: MockRecord[] }) {
  const [hover, setHover] = useState<number | null>(null);
  // Draw at the real on-screen width so labels stay readable on phones instead of shrinking.
  const box = useRef<HTMLDivElement>(null);
  const [W, setW] = useState(560);
  useEffect(() => {
    const el = box.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(([e]) => { if (e.contentRect.width > 0) setW(Math.round(e.contentRect.width)); });
    ro.observe(el);
    return () => ro.disconnect();
  }, [mocks.length > 0]);
  if (!mocks.length) return null;
  const pts = mocks.map((m, i) => ({
    m, pct: m.total ? Math.round((m.score / m.total) * 100) : 0,
    x: PAD.l + (mocks.length === 1 ? (W - PAD.l - PAD.r) / 2 : (i / (mocks.length - 1)) * (W - PAD.l - PAD.r)),
  })).map((p) => ({ ...p, y: PAD.t + (1 - p.pct / 100) * (H - PAD.t - PAD.b) }));
  const best = Math.max(...pts.map((p) => p.pct));
  const h = hover == null ? null : pts[hover];
  return (
    <section className="rounded-3xl border border-line bg-surface/85 p-5 sm:p-6">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="font-display text-lg font-bold">Your mock scores</h2>
        <p className="text-sm text-muted">Best {best}% · last {mocks.length}</p>
      </div>
      <div ref={box} className="relative mt-3">
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={`Mock scores over time: ${pts.map((p) => `${p.pct}%`).join(', ')}`}>
          {[0, 50, 100].map((v) => {
            const y = PAD.t + (1 - v / 100) * (H - PAD.t - PAD.b);
            return (
              <g key={v}>
                <line x1={PAD.l} x2={W - PAD.r} y1={y} y2={y} stroke="var(--line)" strokeWidth={1} />
                <text x={PAD.l - 8} y={y + 4} textAnchor="end" fontSize="11" fill="var(--muted)">{v}%</text>
              </g>
            );
          })}
          <line x1={PAD.l} x2={W - PAD.r} y1={PAD.t + 0.15 * (H - PAD.t - PAD.b)} y2={PAD.t + 0.15 * (H - PAD.t - PAD.b)} stroke="var(--hl)" strokeOpacity={0.5} strokeDasharray="4 4" strokeWidth={1} />
          <text x={W - PAD.r} y={PAD.t + 0.15 * (H - PAD.t - PAD.b) - 5} textAnchor="end" fontSize="11" fill="var(--muted)">85% exam-ready</text>
          {pts.length > 1 && (
            <polyline points={pts.map((p) => `${p.x},${p.y}`).join(' ')} fill="none" stroke="var(--accent)" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
          )}
          {pts.map((p, i) => (
            <g key={i}>
              <circle cx={p.x} cy={p.y} r={hover === i ? 6 : 4.5} fill="var(--accent)" stroke="var(--surface)" strokeWidth={2} />
              <circle
                cx={p.x} cy={p.y} r={16} fill="transparent" tabIndex={0}
                aria-label={`Mock ${i + 1}: ${p.m.score} of ${p.m.total} on ${p.m.date}`}
                onPointerEnter={() => setHover(i)} onPointerLeave={() => setHover(null)}
                onFocus={() => setHover(i)} onBlur={() => setHover(null)}
              />
            </g>
          ))}
          {pts.length > 0 && (
            <text x={pts[pts.length - 1].x} y={pts[pts.length - 1].y - 10} textAnchor={pts.length > 1 ? 'end' : 'middle'} fontSize="12" fontWeight="600" fill="var(--text)">
              {pts[pts.length - 1].pct}%
            </text>
          )}
        </svg>
        {h && (
          <div className="pointer-events-none absolute -translate-x-1/2 -translate-y-full rounded-xl border border-line bg-surface-2 px-3 py-2 text-xs shadow-lg"
            style={{ left: `${(h.x / W) * 100}%`, top: `${(h.y / H) * 100}%`, marginTop: -10 }}>
            <p className="font-semibold">{h.m.score}/{h.m.total} ({h.pct}%)</p>
            <p className="text-muted">{h.m.date} · {Math.round(h.m.seconds / 60)} min</p>
          </div>
        )}
      </div>
      <table className="sr-only">
        <caption>Mock exam history</caption>
        <thead><tr><th>Date</th><th>Score</th><th>Minutes</th></tr></thead>
        <tbody>{mocks.map((m, i) => <tr key={i}><td>{m.date}</td><td>{m.score}/{m.total}</td><td>{Math.round(m.seconds / 60)}</td></tr>)}</tbody>
      </table>
    </section>
  );
}
