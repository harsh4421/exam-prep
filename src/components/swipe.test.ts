import { expect, test } from 'vitest';
import { swipeDirection } from './swipeDirection';

test('a clear left swipe means next, right means previous', () => {
  expect(swipeDirection(-90, 10)).toBe('next');
  expect(swipeDirection(90, -12)).toBe('prev');
});

test('short or mostly vertical moves are ignored', () => {
  expect(swipeDirection(-40, 0)).toBeNull();
  expect(swipeDirection(-90, 80)).toBeNull();
  expect(swipeDirection(0, 200)).toBeNull();
});
