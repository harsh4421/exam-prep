import { expect, test } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import TechText from './TechText';

test('is one accessible image named by the text, not a heap of letters', () => {
  render(<TechText text="sprint." />);
  expect(screen.getByRole('img', { name: 'sprint.' })).toBeInTheDocument();
});

test('the letter under the pointer gets a selection box with its name and size', () => {
  const { container } = render(<TechText text="sprint." />);
  const letters = container.querySelectorAll('.tt-ch');
  expect(letters).toHaveLength(7)
  expect(container.querySelector('.tt-box')).toBeNull();
  fireEvent.pointerEnter(letters[1]);
  expect(letters[1]).toHaveAttribute('data-on', 'true');
  expect(container.querySelector('.tt-label')?.textContent).toMatch(/^p · \d+ × \d+$/);
  expect(container.querySelectorAll('.tt-h')).toHaveLength(4);
});

test('moving on or leaving clears the box', () => {
  const { container } = render(<TechText text="sprint." />);
  const letters = container.querySelectorAll('.tt-ch');
  fireEvent.pointerEnter(letters[0]);
  fireEvent.pointerEnter(letters[2]);
  expect(container.querySelectorAll('.tt-box')).toHaveLength(1);
  expect(letters[0]).not.toHaveAttribute('data-on');
  fireEvent.pointerLeave(screen.getByRole('img'));
  expect(container.querySelector('.tt-box')).toBeNull();
});
