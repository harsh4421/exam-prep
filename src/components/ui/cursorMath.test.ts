import { expect, test } from 'vitest';
import { INTERACTIVE, isInteractive, spring, trailWidth } from './cursorMath';

test('the trail tapers from the head to nothing at the tail', () => {
  const w = [0, 5, 10, 15, 19].map((i) => trailWidth(i, 20, 1));
  expect(w).toEqual([...w].sort((a, b) => b - a));
  expect(w[0]).toBeGreaterThan(w[4]);
  expect(trailWidth(19, 20, 1)).toBeGreaterThan(0);
});

test('the trail thins over interactive things', () => {
  expect(trailWidth(3, 20, 0.35)).toBeCloseTo(trailWidth(3, 20, 1) * 0.35);
});

test('links, buttons, form fields and the custom radios and options count as interactive', () => {
  document.body.innerHTML = '<a id="a" href="#"><span id="in">x</span></a><button id="b"></button><div role="radio" id="r"></div><li role="option" id="o"></li><p id="p"></p><input id="i" />';
  for (const id of ['a', 'in', 'b', 'r', 'o', 'i']) expect(isInteractive(document.getElementById(id)), id).toBe(true);
  expect(isInteractive(document.getElementById('p'))).toBe(false);
  expect(isInteractive(null)).toBe(false);
  expect(INTERACTIVE).toContain('button');
});

test('a spring moves towards its target, can overshoot, and settles', () => {
  let s = { x: 0, v: 0 };
  let peak = 0;
  for (let i = 0; i < 200; i++) { s = spring(s, 100, 0.2, 0.7); peak = Math.max(peak, s.x); }
  expect(peak).toBeGreaterThan(100); // springy: overshoots a little
  expect(s.x).toBeCloseTo(100, 1);
  expect(Math.abs(s.v)).toBeLessThan(0.01);
});
