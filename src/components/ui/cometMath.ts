// Geometry for the Comet Dial: a 270 degree sweep that starts bottom-left (135 degrees, clockwise from "right").
export const START = 135;
export const SWEEP = 270;

const clamp = (v: number) => Math.max(0, Math.min(1, v));

export const headAngle = (v: number) => START + clamp(v) * SWEEP;
export const litTicks = (v: number, n: number) => Math.round(clamp(v) * n);

export function polar(cx: number, cy: number, r: number, deg: number): [number, number] {
  const a = (deg * Math.PI) / 180;
  return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
}

export function arcPath(cx: number, cy: number, r: number, from: number, to: number): string {
  const [x1, y1] = polar(cx, cy, r, from);
  const [x2, y2] = polar(cx, cy, r, to);
  return `M ${x1.toFixed(3)} ${y1.toFixed(3)} A ${r} ${r} 0 ${to - from > 180 ? 1 : 0} 1 ${x2.toFixed(3)} ${y2.toFixed(3)}`;
}

// The progress arc cut into pieces whose opacity rises towards the head, which is what makes it look like a comet tail.
export function cometSegments(v: number, n = 18): { from: number; to: number; opacity: number }[] {
  if (clamp(v) <= 0) return [];
  const total = headAngle(v) - START;
  return Array.from({ length: n }, (_, i) => ({
    from: START + (i * total) / n,
    to: START + ((i + 1) * total) / n,
    opacity: i === n - 1 ? 1 : 0.15 + (0.85 * (i + 1)) / n,
  }));
}
