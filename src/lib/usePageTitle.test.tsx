import { expect, test } from 'vitest';
import { render } from '@testing-library/react';
import { DEFAULT_TITLE, usePageTitle } from './usePageTitle';

function Page({ title }: { title: string }) {
  usePageTitle(title);
  return null;
}

test('sets the tab title and restores the site title when the page closes', () => {
  const { rerender, unmount } = render(<Page title="Mock exam · ML · sprint" />);
  expect(document.title).toBe('Mock exam · ML · sprint');
  rerender(<Page title="ML · sprint" />);
  expect(document.title).toBe('ML · sprint');
  unmount();
  expect(document.title).toBe(DEFAULT_TITLE);
});
