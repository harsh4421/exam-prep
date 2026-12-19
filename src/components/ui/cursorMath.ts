export const INTERACTIVE = 'a,button,input,select,textarea,summary,label,[role=button],[role=radio],[role=option],[role=listbox],[tabindex]:not([tabindex="-1"])';

export const isInteractive = (el: Element | null): boolean => !!el?.closest?.(INTERACTIVE);

// Width at point i of n along the trail: fat at the head, thin at the tail. `thin` shrinks it over links and buttons.
export const trailWidth = (i: number, n: number, thin: number, base = 5.5): number => base * Math.pow(1 - i / n, 1.35) * thin;

// One step of a damped spring towards a target; k is stiffness, d is how much speed is kept (below 1).
export function spring(s: { x: number; v: number }, target: number, k: number, d: number): { x: number; v: number } {
  const v = (s.v + (target - s.x) * k) * d;
  return { x: s.x + v, v };
}
