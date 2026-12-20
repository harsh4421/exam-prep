import { afterEach, expect, test, vi } from 'vitest';
import { fireEvent, render } from '@testing-library/react';
import { useKeys } from './useKeys';

function Keys({ on }: { on: (e: KeyboardEvent) => void }) {
  useKeys(on);
  return null;
}

afterEach(() => vi.restoreAllMocks());

test('listens once and always calls the latest handler', () => {
  const add = vi.spyOn(window, 'addEventListener');
  const first = vi.fn(), second = vi.fn();
  const { rerender, unmount } = render(<Keys on={first} />);
  rerender(<Keys on={second} />);
  fireEvent.keyDown(window, { key: 'b' });
  expect(first).not.toHaveBeenCalled();
  expect(second).toHaveBeenCalledTimes(1);
  expect(add.mock.calls.filter(([t]) => t === 'keydown')).toHaveLength(1);
  unmount();
  fireEvent.keyDown(window, { key: 'b' });
  expect(second).toHaveBeenCalledTimes(1);
});
