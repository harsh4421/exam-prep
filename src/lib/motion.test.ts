import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import { isCalm, prefersReducedMotion, setCalm, useReducedMotion } from './motion';
import { loadSite } from './storage';

const media = (reduce: boolean) => (q: string) => ({ matches: reduce && q.includes('reduce'), media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, onchange: null, dispatchEvent: () => false });

beforeEach(() => { localStorage.clear(); setCalm(false); vi.stubGlobal('matchMedia', media(false)); });
afterEach(() => { vi.unstubAllGlobals(); setCalm(false); });

test('calm mode counts as reduced motion even when the device allows motion', () => {
  expect(prefersReducedMotion()).toBe(false);
  setCalm(true);
  expect(prefersReducedMotion()).toBe(true);
});

test('the device asking for reduced motion still wins with calm mode off', () => {
  vi.stubGlobal('matchMedia', media(true));
  expect(prefersReducedMotion()).toBe(true);
});

test('calm mode is saved on the device and marked on the page', () => {
  setCalm(true);
  expect(isCalm()).toBe(true);
  expect(loadSite().calm).toBe(true);
  expect(document.documentElement.dataset.calm).toBe('');
  setCalm(false);
  expect(loadSite().calm).toBe(false);
  expect(document.documentElement.dataset.calm).toBeUndefined();
});

test('components re-render when calm mode is switched', () => {
  const { result } = renderHook(() => useReducedMotion());
  expect(result.current).toBe(false);
  act(() => setCalm(true));
  expect(result.current).toBe(true);
});
