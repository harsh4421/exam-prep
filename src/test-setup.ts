import '@testing-library/jest-dom/vitest';

// jsdom has no IntersectionObserver; treat everything as on screen.
class IO {
  constructor(private cb: IntersectionObserverCallback) {}
  observe(el: Element) { queueMicrotask(() => this.cb([{ isIntersecting: true, target: el } as IntersectionObserverEntry], this as unknown as IntersectionObserver)); }
  unobserve() {}
  disconnect() {}
  takeRecords() { return []; }
}
globalThis.IntersectionObserver ??= IO as unknown as typeof IntersectionObserver;
