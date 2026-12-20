import { MotionConfig, MotionGlobalConfig } from 'motion/react';
import type { ReactNode } from 'react';
import { useReducedMotion } from '../lib/motion';

// When the device asks for reduced motion, or the student turns on Calm mode, every Motion animation
// (including widths, heights and SVG strokes, which reducedMotion="user" alone leaves running) jumps to its end.
export default function MotionPrefs({ children }: { children: ReactNode }) {
  const reduce = useReducedMotion();
  MotionGlobalConfig.skipAnimations = reduce;
  return <MotionConfig reducedMotion={reduce ? 'always' : 'never'}>{children}</MotionConfig>;
}
