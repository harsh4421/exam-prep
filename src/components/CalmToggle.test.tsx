import { afterEach, expect, test } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { MotionGlobalConfig } from 'motion/react';
import CalmToggle from './CalmToggle';
import MotionPrefs from './MotionPrefs';
import { setCalm } from '../lib/motion';

afterEach(() => { setCalm(false); MotionGlobalConfig.skipAnimations = false; });

test('the Calm mode button turns every animation off and back on', () => {
  render(<MotionPrefs><CalmToggle /></MotionPrefs>);
  const btn = screen.getByRole('button', { name: /calm mode/i });
  expect(btn.getAttribute('aria-pressed')).toBe('false');
  fireEvent.click(btn);
  expect(btn.getAttribute('aria-pressed')).toBe('true');
  expect(MotionGlobalConfig.skipAnimations).toBe(true);
  fireEvent.click(btn);
  expect(MotionGlobalConfig.skipAnimations).toBe(false);
});
