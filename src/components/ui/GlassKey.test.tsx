import { expect, test } from 'vitest';
import { render, screen } from '@testing-library/react';
import GlassKey, { KeyHints } from './GlassKey';

test('a key shows its legend and tone', () => {
  const { container } = render(<GlassKey tone="right">B</GlassKey>);
  expect(screen.getByText('B')).toHaveAttribute('data-tone', 'right');
  expect(container.querySelector('.glass-key')).toBeInTheDocument();
});

test('the key is idle by default', () => {
  render(<GlassKey>A</GlassKey>);
  expect(screen.getByText('A')).toHaveAttribute('data-tone', 'idle');
});

test('hints list each shortcut as keys plus a plain-text meaning, and are real kbd elements', () => {
  const { container } = render(<KeyHints items={[{ keys: ['A', 'D'], label: 'answer' }, { keys: ['←', '→'], label: 'move' }]} />);
  expect(screen.getByRole('list', { name: 'Keyboard shortcuts' })).toBeInTheDocument();
  expect(container.querySelectorAll('kbd')).toHaveLength(4);
  expect(screen.getByText('answer')).toBeInTheDocument();
  expect(screen.getByText('move')).toBeInTheDocument();
});
