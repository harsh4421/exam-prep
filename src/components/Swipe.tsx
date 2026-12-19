import { useRef, type ReactNode } from 'react';
import { swipeDirection } from './swipeDirection';

// Swipe left for the next question, right for the previous one. Plain touch events, so
// taps on options and vertical scrolling behave exactly as normal.
export default function Swipe({ children, onNext, onPrev }: { children: ReactNode; onNext: () => void; onPrev: () => void }) {
  const start = useRef<{ x: number; y: number } | null>(null);
  return (
    <div
      onTouchStart={(e) => {
        const t = e.touches[0];
        start.current = e.touches.length === 1 ? { x: t.clientX, y: t.clientY } : null;
      }}
      onTouchEnd={(e) => {
        const s = start.current;
        start.current = null;
        const t = e.changedTouches[0];
        if (!s || !t) return;
        const d = swipeDirection(t.clientX - s.x, t.clientY - s.y);
        if (d === 'next') onNext();
        else if (d === 'prev') onPrev();
      }}
      onTouchCancel={() => { start.current = null; }}
    >
      {children}
    </div>
  );
}
