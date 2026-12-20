// One switch for "less movement": the device's reduced-motion setting, or the student's own Calm mode.
// Calm mode is saved on the device and marked on <html data-calm> so CSS can quiet down too.
import { useSyncExternalStore } from 'react';
import { loadSite, saveSite } from './storage';

const QUERY = '(prefers-reduced-motion: reduce)';
const listeners = new Set<() => void>();
let calm = !!loadSite().calm;
mark();

function mark() {
  if (typeof document === 'undefined') return;
  if (calm) document.documentElement.dataset.calm = '';
  else delete document.documentElement.dataset.calm;
}

const deviceReduced = () => typeof window !== 'undefined' && !!window.matchMedia?.(QUERY)?.matches;

export const isCalm = () => calm;

export function setCalm(on: boolean) {
  calm = on;
  saveSite({ calm: on });
  mark();
  listeners.forEach((l) => l());
}

export const prefersReducedMotion = () => calm || deviceReduced();

function subscribe(l: () => void) {
  listeners.add(l);
  const mq = typeof window !== 'undefined' ? window.matchMedia?.(QUERY) : undefined;
  mq?.addEventListener?.('change', l);
  return () => { listeners.delete(l); mq?.removeEventListener?.('change', l); };
}

/** True while motion should be reduced; re-renders when Calm mode or the device setting changes. */
export const useReducedMotion = () => useSyncExternalStore(subscribe, prefersReducedMotion, () => false);
/** Just the Calm mode switch, for the toggle button. */
export const useCalm = () => useSyncExternalStore(subscribe, isCalm, () => false);
