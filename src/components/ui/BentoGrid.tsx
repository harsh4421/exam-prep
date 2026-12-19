// Grid whose tiles all glow along their borders toward the pointer. Inspired by React Bits "Magic Bento"; written from scratch.
import { useRef, type ReactNode } from 'react';

export default function BentoGrid({ children, className = '' }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  function move(e: React.PointerEvent) {
    if (e.pointerType !== 'mouse') return;
    ref.current?.querySelectorAll<HTMLElement>('[data-bento]').forEach((el) => {
      const r = el.getBoundingClientRect();
      el.style.setProperty('--bx', `${e.clientX - r.left}px`);
      el.style.setProperty('--by', `${e.clientY - r.top}px`);
    });
  }
  return <div ref={ref} onPointerMove={move} className={`bento ${className}`}>{children}</div>;
}
