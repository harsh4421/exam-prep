import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { act, fireEvent, render, screen } from '@testing-library/react';
import FoldSend from './FoldSend';

function reducedMotion(on: boolean) {
  window.matchMedia = vi.fn().mockImplementation((q: string) => ({
    matches: on && q.includes('prefers-reduced-motion'), media: q, addEventListener() {}, removeEventListener() {},
    addListener() {}, removeListener() {}, onchange: null, dispatchEvent: () => false,
  })) as unknown as typeof window.matchMedia;
}

beforeEach(() => { vi.useFakeTimers(); reducedMotion(false); });
afterEach(() => vi.useRealTimers());

test('plays fold, flight and tick, then sends exactly once', () => {
  const sent = vi.fn();
  render(<FoldSend onSend={sent}>Submit exam</FoldSend>);
  const b = screen.getByRole('button', { name: /submit exam/i });
  expect(b).toHaveAttribute('data-state', 'idle');
  fireEvent.click(b);
  expect(b).toHaveAttribute('data-state', 'folding');
  expect(sent).not.toHaveBeenCalled();
  act(() => { vi.advanceTimersByTime(400); });
  expect(b).toHaveAttribute('data-state', 'flying');
  expect(sent).not.toHaveBeenCalled();
  act(() => { vi.advanceTimersByTime(600); });
  expect(b).toHaveAttribute('data-state', 'sent');
  expect(sent).toHaveBeenCalledTimes(1);
  act(() => { vi.advanceTimersByTime(5000); });
  expect(sent).toHaveBeenCalledTimes(1);
});

test('clicking again while it plays does not send twice', () => {
  const sent = vi.fn();
  render(<FoldSend onSend={sent}>Submit</FoldSend>);
  const b = screen.getByRole('button');
  fireEvent.click(b);
  fireEvent.click(b);
  act(() => { vi.advanceTimersByTime(300); });
  fireEvent.click(b);
  act(() => { vi.advanceTimersByTime(2000); });
  expect(sent).toHaveBeenCalledTimes(1);
});

test('it is busy while playing and announces progress to screen readers', () => {
  render(<FoldSend onSend={() => {}}>Submit</FoldSend>);
  const b = screen.getByRole('button');
  expect(b).not.toHaveAttribute('aria-busy', 'true');
  fireEvent.click(b);
  expect(b).toHaveAttribute('aria-busy', 'true');
  expect(screen.getByRole('status')).toHaveTextContent(/sending/i);
});

test('with reduced motion it sends at once, with no animation', () => {
  reducedMotion(true);
  const sent = vi.fn();
  render(<FoldSend onSend={sent}>Submit</FoldSend>);
  fireEvent.click(screen.getByRole('button'));
  expect(sent).toHaveBeenCalledTimes(1);
});

test('it can be disabled', () => {
  const sent = vi.fn();
  render(<FoldSend onSend={sent} disabled>Submit</FoldSend>);
  fireEvent.click(screen.getByRole('button'));
  act(() => { vi.advanceTimersByTime(2000); });
  expect(sent).not.toHaveBeenCalled();
});

test('a send that was started is cancelled if the button unmounts first', () => {
  const sent = vi.fn();
  const { unmount } = render(<FoldSend onSend={sent}>Submit</FoldSend>);
  fireEvent.click(screen.getByRole('button'));
  unmount();
  act(() => { vi.advanceTimersByTime(2000); });
  expect(sent).not.toHaveBeenCalled();
});

test('after sending, a button that stays on screen goes back to ready', () => {
  render(<FoldSend onSend={() => {}}>Submit</FoldSend>);
  const b = screen.getByRole('button');
  fireEvent.click(b);
  act(() => { vi.advanceTimersByTime(1000); });
  expect(b).toHaveAttribute('data-state', 'sent');
  act(() => { vi.advanceTimersByTime(1300); });
  expect(b).toHaveAttribute('data-state', 'idle');
  expect(b).not.toHaveAttribute('aria-busy');
});
