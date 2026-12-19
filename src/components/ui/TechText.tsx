// A wordmark whose letters turn into dashed vector paths, inside a selection box, under the pointer.
// Inspired by React Bits "Tech Text"; written from scratch for this site.
// Touch works by dragging a finger across the letters. Reduced motion keeps the outline but stops the marching dashes.
import { useState } from 'react';

type On = { i: number; w: number; h: number; base: number };

function baseline(el: HTMLElement): number {
  const cs = getComputedStyle(el);
  const size = parseFloat(cs.fontSize) || 16;
  const ctx = document.createElement('canvas').getContext?.('2d');
  if (!ctx) return size * 0.82;
  ctx.font = `${cs.fontWeight} ${size}px ${cs.fontFamily}`;
  const m = ctx.measureText('x');
  const asc = m.fontBoundingBoxAscent, desc = m.fontBoundingBoxDescent;
  if (!asc && !desc) return size * 0.82;
  const lh = cs.lineHeight === 'normal' ? asc + desc : parseFloat(cs.lineHeight) || size;
  return (lh - (asc + desc)) / 2 + asc;
}

export default function TechText({ text, className = '' }: { text: string; className?: string }) {
  const [on, setOn] = useState<On | null>(null);
  const chars = [...text];

  function enter(e: React.PointerEvent<HTMLSpanElement>, i: number) {
    const el = e.currentTarget;
    const r = el.getBoundingClientRect();
    setOn({ i, w: Math.round(r.width), h: Math.round(r.height), base: baseline(el) });
  }

  return (
    <span role="img" aria-label={text} className={`inline-block select-none ${className}`} onPointerLeave={() => setOn(null)} style={{ touchAction: 'pan-y' }}>
      {chars.map((ch, i) => {
        if (ch === ' ') return <span key={i} aria-hidden="true">{' '}</span>;
        const active = on?.i === i;
        return (
          <span key={i} aria-hidden="true" className="tt-ch" data-on={active || undefined} onPointerEnter={(e) => enter(e, i)}>
            <span className="tt-glyph">{ch}</span>
            {active && on && (
              <>
                <svg className="tt-svg" width="100%" height="100%"><text x="0" y={on.base}>{ch}</text></svg>
                <span className="tt-box">
                  {(['tl', 'tr', 'bl', 'br'] as const).map((p) => <span key={p} className="tt-h" data-p={p} />)}
                  <span className="tt-label">{ch} · {on.w} × {on.h}</span>
                </span>
              </>
            )}
          </span>
        );
      })}
    </span>
  );
}
