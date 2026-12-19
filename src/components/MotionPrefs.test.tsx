import { afterEach, expect, test, vi } from 'vitest';
import { render } from '@testing-library/react';
import { MotionGlobalConfig } from 'motion/react';
import MotionPrefs from './MotionPrefs';

const media = (reduce: boolean) => (q: string) => ({ matches: reduce && q.includes('reduce'), media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, onchange: null, dispatchEvent: () => false });

afterEach(() => { vi.unstubAllGlobals(); MotionGlobalConfig.skipAnimations = false; });

// reducedMotion="user" alone leaves width/height/stroke animations running; skipAnimations stops them all.
test('reduced motion turns every Motion animation off', () => {
  vi.stubGlobal('matchMedia', media(true));
  render(<MotionPrefs><div /></MotionPrefs>);
  expect(MotionGlobalConfig.skipAnimations).toBe(true);
});

test('animations stay on when the device does not ask for reduced motion', () => {
  vi.stubGlobal('matchMedia', media(false));
  render(<MotionPrefs><div /></MotionPrefs>);
  expect(MotionGlobalConfig.skipAnimations).toBe(false);
});
