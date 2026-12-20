import { expect, test } from 'vitest';
import { INTERACTIVE, follow, isInteractive, spring } from './cursorMath';

test('the dot glides to the pointer without ever overshooting it', () => {
  let x = 0;
  const seen: number[] = [];
  for (let i = 0; i < 60; i++) { x = follow(x, 100, 16.7); seen.push(x); }
  expect(seen).toEqual([...seen].sort((a, b) => a - b)); // only ever moves towards the pointer
  expect(Math.max(...seen)).toBeLessThanOrEqual(100);
  expect(x).toBeCloseTo(100, 1);
});

test('the dot covers the same distance whatever the frame rate', () => {
  let fast = 0, slow = 0;
  for (let i = 0; i < 4; i++) fast = follow(fast, 100, 8.35);
  for (let i = 0; i < 2; i++) slow = follow(slow, 100, 16.7);
  expect(fast).toBeCloseTo(slow, 5);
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
