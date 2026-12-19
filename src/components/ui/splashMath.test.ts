import { expect, test } from 'vitest';
import { sampleTargets, splashDone } from './splashMath';

// 4x2 pixels, RGBA. Opaque at (0,0), (3,0) and (1,1); everything else transparent.
const px = (a: number) => [0, 0, 0, a];
const DATA = [...px(255), ...px(0), ...px(0), ...px(255), ...px(0), ...px(200), ...px(0), ...px(0)];

test('sampleTargets picks the positions of opaque pixels', () => {
  expect(sampleTargets(DATA, 4, 2, 1)).toEqual([[0, 0], [3, 0], [1, 1]]);
});

test('faint pixels are ignored', () => {
  expect(sampleTargets([...px(100), ...px(129)], 2, 1, 1)).toEqual([[1, 0]]);
});

test('a bigger step samples a coarser grid', () => {
  const all = Array.from({ length: 8 * 8 }, () => px(255)).flat();
  expect(sampleTargets(all, 8, 8, 1)).toHaveLength(64);
  expect(sampleTargets(all, 8, 8, 4)).toHaveLength(4);
});

test('splash waits for both the minimum time and the data, but never past the maximum', () => {
  const o = { min: 900, max: 2400 };
  expect(splashDone({ elapsed: 500, ready: true, ...o })).toBe(false);
  expect(splashDone({ elapsed: 1000, ready: false, ...o })).toBe(false);
  expect(splashDone({ elapsed: 1000, ready: true, ...o })).toBe(true);
  expect(splashDone({ elapsed: 2400, ready: false, ...o })).toBe(true);
});
