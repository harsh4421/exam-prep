import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { act, fireEvent, render, screen } from '@testing-library/react';
import HoldButton from './HoldButton';

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

test('holding for the full time completes once', () => {
  const done = vi.fn();
  render(<HoldButton onComplete={done}>Hold to submit</HoldButton>);
  const b = screen.getByRole('button', { name: /hold to submit/i });
  fireEvent.pointerDown(b);
  act(() => { vi.advanceTimersByTime(500); });
  expect(done).not.toHaveBeenCalled();
  act(() => { vi.advanceTimersByTime(400); });
  expect(done).toHaveBeenCalledTimes(1);
  fireEvent.pointerUp(b);
  act(() => { vi.advanceTimersByTime(2000); });
  expect(done).toHaveBeenCalledTimes(1);
});

test('letting go early does nothing', () => {
  const done = vi.fn();
  render(<HoldButton onComplete={done}>Hold to submit</HoldButton>);
  const b = screen.getByRole('button');
  fireEvent.pointerDown(b);
  act(() => { vi.advanceTimersByTime(300); });
  fireEvent.pointerUp(b);
  act(() => { vi.advanceTimersByTime(2000); });
  expect(done).not.toHaveBeenCalled();
});

test('a real mouse click on its own does not complete', () => {
  const done = vi.fn();
  render(<HoldButton onComplete={done}>Hold to submit</HoldButton>);
  fireEvent.click(screen.getByRole('button'), { detail: 1 });
  expect(done).not.toHaveBeenCalled();
});

test('keyboard and screen-reader activation completes at once', () => {
  const done = vi.fn();
  render(<HoldButton onComplete={done}>Hold to submit</HoldButton>);
  fireEvent.click(screen.getByRole('button'), { detail: 0 });
  expect(done).toHaveBeenCalledTimes(1);
});
