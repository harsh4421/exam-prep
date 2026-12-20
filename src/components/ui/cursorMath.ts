export const INTERACTIVE = 'a,button,input,select,textarea,summary,label,[role=button],[role=radio],[role=option],[role=listbox],[tabindex]:not([tabindex="-1"])';

export const isInteractive = (el: Element | null): boolean => !!el?.closest?.(INTERACTIVE);

// Moves x part of the way to the target after `ms` milliseconds. It never overshoots, and the
// distance covered depends only on time, not on the frame rate.
export function follow(x: number, target: number, ms: number, halfLife = 40): number {
  return target + (x - target) * Math.pow(0.5, ms / halfLife);
}

// One step of a damped spring towards a target; k is stiffness, d is how much speed is kept (below 1). Used by the splash.
export function spring(s: { x: number; v: number }, target: number, k: number, d: number): { x: number; v: number } {
  const v = (s.v + (target - s.x) * k) * d;
  return { x: s.x + v, v };
}
