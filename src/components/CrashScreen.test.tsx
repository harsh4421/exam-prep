import { expect, test, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import CrashScreen from './CrashScreen';

function Boom(): never { throw new Error('kaboom'); }

test('shows its children when nothing goes wrong', () => {
  render(<CrashScreen><p>All good</p></CrashScreen>);
  expect(screen.getByText('All good')).toBeInTheDocument();
});

test('a crash shows a way out instead of a blank page, and says progress is safe', () => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
  render(<CrashScreen><Boom /></CrashScreen>);
  expect(screen.getByRole('alert')).toHaveTextContent('Something went wrong');
  expect(screen.getByRole('alert')).toHaveTextContent('Your progress is safe');
  expect(screen.getByRole('button', { name: 'Reload the page' })).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'Go to the home page' })).toHaveAttribute('href', '#/');
  expect(screen.getByRole('link', { name: 'Report the problem' }).getAttribute('href')).toContain('kaboom');
});

test('reload reloads the page', () => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
  const reload = vi.fn();
  Object.defineProperty(window, 'location', { value: { ...window.location, reload }, configurable: true });
  render(<CrashScreen><Boom /></CrashScreen>);
  fireEvent.click(screen.getByRole('button', { name: 'Reload the page' }));
  expect(reload).toHaveBeenCalled();
});
