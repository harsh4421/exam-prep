import { expect, test, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import JellyRadio from './JellyRadio';

const OPTS = [{ value: 0, label: 'All' }, { value: 1, label: 'Easy' }, { value: 2, label: 'Medium' }, { value: 3, label: 'Hard' }];

test('is a labelled radio group with the current value checked', () => {
  render(<JellyRadio label="Level" options={OPTS} value={2} onChange={() => {}} />);
  expect(screen.getByRole('radiogroup', { name: 'Level' })).toBeInTheDocument();
  expect(screen.getAllByRole('radio')).toHaveLength(4);
  expect(screen.getByRole('radio', { name: 'Medium' })).toHaveAttribute('aria-checked', 'true');
  expect(screen.getByRole('radio', { name: 'Easy' })).toHaveAttribute('aria-checked', 'false');
});

test('clicking a chip chooses it', () => {
  const on = vi.fn();
  render(<JellyRadio label="Level" options={OPTS} value={0} onChange={on} />);
  fireEvent.click(screen.getByRole('radio', { name: 'Hard' }));
  expect(on).toHaveBeenCalledWith(3);
});

test('only the chosen chip is in the tab order, and arrows move and choose, wrapping round', () => {
  const on = vi.fn();
  render(<JellyRadio label="Level" options={OPTS} value={3} onChange={on} />);
  expect(screen.getByRole('radio', { name: 'Hard' })).toHaveAttribute('tabindex', '0');
  expect(screen.getByRole('radio', { name: 'All' })).toHaveAttribute('tabindex', '-1');
  fireEvent.keyDown(screen.getByRole('radio', { name: 'Hard' }), { key: 'ArrowRight' });
  expect(on).toHaveBeenLastCalledWith(0);
  fireEvent.keyDown(screen.getByRole('radio', { name: 'Hard' }), { key: 'ArrowLeft' });
  expect(on).toHaveBeenLastCalledWith(2);
});

test('Home and End jump to the first and last chip', () => {
  const on = vi.fn();
  render(<JellyRadio label="Level" options={OPTS} value={1} onChange={on} />);
  fireEvent.keyDown(screen.getByRole('radio', { name: 'Easy' }), { key: 'End' });
  expect(on).toHaveBeenLastCalledWith(3);
  fireEvent.keyDown(screen.getByRole('radio', { name: 'Easy' }), { key: 'Home' });
  expect(on).toHaveBeenLastCalledWith(0);
});

test('if the value matches no option the first chip stays reachable by keyboard', () => {
  render(<JellyRadio label="Level" options={OPTS} value={99} onChange={() => {}} />);
  expect(screen.getByRole('radio', { name: 'All' })).toHaveAttribute('tabindex', '0');
});
