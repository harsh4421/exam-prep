import { expect, test } from 'vitest';
import { START, SWEEP, arcPath, cometSegments, headAngle, litTicks, polar } from './cometMath';

test('polar converts an angle to a point, 0 degrees pointing right and angles running clockwise', () => {
  const [x, y] = polar(50, 50, 40, 0);
  expect(x).toBeCloseTo(90); expect(y).toBeCloseTo(50);
  const [x2, y2] = polar(50, 50, 40, 90);
  expect(x2).toBeCloseTo(50); expect(y2).toBeCloseTo(90);
});

test('the dial sweeps 270 degrees starting bottom-left', () => {
  expect(START).toBe(135);
  expect(SWEEP).toBe(270);
  expect(headAngle(0)).toBe(135);
  expect(headAngle(1)).toBe(405);
  expect(headAngle(0.5)).toBe(270);
});

test('values outside 0..1 are clamped', () => {
  expect(headAngle(-3)).toBe(135);
  expect(headAngle(7)).toBe(405);
  expect(litTicks(2, 40)).toBe(40);
  expect(litTicks(-1, 40)).toBe(0);
});

test('litTicks rounds to the nearest tick', () => {
  expect(litTicks(0, 40)).toBe(0);
  expect(litTicks(0.5, 40)).toBe(20);
  expect(litTicks(1, 40)).toBe(40);
  expect(litTicks(0.013, 40)).toBe(1);
});

test('arcPath uses the large-arc flag only past half a turn', () => {
  expect(arcPath(50, 50, 45, 135, 200)).toMatch(/ 0 0 1 /);
  expect(arcPath(50, 50, 45, 135, 405)).toMatch(/ 0 1 1 /);
});

test('the comet has no segments at zero, and its tail fades in towards the head', () => {
  expect(cometSegments(0)).toEqual([]);
  const segs = cometSegments(0.8, 12);
  expect(segs).toHaveLength(12);
  expect(segs[0].from).toBeCloseTo(135);
  expect(segs[11].to).toBeCloseTo(headAngle(0.8));
  const o = segs.map((s) => s.opacity);
  expect(o).toEqual([...o].sort((a, b) => a - b));
  expect(o[11]).toBe(1);
  expect(o[0]).toBeGreaterThan(0);
});

test('a tiny value still draws at least one segment', () => {
  expect(cometSegments(0.01, 12).length).toBeGreaterThan(0);
});
