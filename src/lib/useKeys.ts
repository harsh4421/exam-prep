import { useLayoutEffect, useRef } from 'react';

// Page-wide keyboard shortcuts. The listener is attached once, in the same step that
// draws the page, so a key pressed the moment the page appears is never lost; the
// handler is read from a ref, so re-renders (like a ticking timer) don't re-attach it.
export function useKeys(handler: (e: KeyboardEvent) => void) {
  const latest = useRef(handler);
  useLayoutEffect(() => { latest.current = handler; });
  useLayoutEffect(() => {
    const on = (e: KeyboardEvent) => latest.current(e);
    window.addEventListener('keydown', on);
    return () => window.removeEventListener('keydown', on);
  }, []);
}
