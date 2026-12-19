import { expect, test, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import Signature from './Signature';

test('is an image described as a signature', () => {
  render(<Signature text="sprint" />);
  expect(screen.getByRole('img', { name: 'Signed, sprint' })).toBeInTheDocument();
});

test('starts writing once it is on screen', async () => {
  render(<Signature />);
  await waitFor(() => expect(screen.getByRole('img')).toHaveAttribute('data-state', 'writing'));
});

test('with reduced motion it is shown finished straight away', () => {
  window.matchMedia = vi.fn().mockImplementation((q: string) => ({ matches: q.includes('reduce'), media: q, addEventListener() {}, removeEventListener() {} })) as unknown as typeof window.matchMedia;
  render(<Signature />);
  expect(screen.getByRole('img')).toHaveAttribute('data-state', 'done');
});
