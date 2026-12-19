import { expect, test, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import ModulePicker from './ModulePicker';

const MODS = ['Introduction', 'Requirements', 'Design'];

function setup(value = 0, onChange = vi.fn()) {
  render(<ModulePicker modules={MODS} value={value} onChange={onChange} />);
  return { onChange, button: screen.getByRole('button', { name: /module/i }) };
}

test('shows the current module on the button and starts closed', () => {
  const { button } = setup(2);
  expect(button).toHaveTextContent('2. Requirements');
  expect(button).toHaveAttribute('aria-expanded', 'false');
  expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
});

test('shows "All modules" for zero', () => {
  const { button } = setup(0);
  expect(button).toHaveTextContent('All modules');
});

test('opens a listbox with every module plus All, current one selected', () => {
  const { button } = setup(1);
  fireEvent.click(button);
  expect(button).toHaveAttribute('aria-expanded', 'true');
  const opts = screen.getAllByRole('option');
  expect(opts).toHaveLength(4);
  expect(opts[0]).toHaveTextContent('All modules');
  expect(screen.getByRole('option', { name: /1\. Introduction/ })).toHaveAttribute('aria-selected', 'true');
});

test('clicking an option chooses it and closes', () => {
  const { button, onChange } = setup();
  fireEvent.click(button);
  fireEvent.click(screen.getByRole('option', { name: /3\. Design/ }));
  expect(onChange).toHaveBeenCalledWith(3);
  expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
});

test('keyboard: arrows move, Enter chooses', () => {
  const { button, onChange } = setup(0);
  fireEvent.keyDown(button, { key: 'ArrowDown' });
  const list = screen.getByRole('listbox');
  fireEvent.keyDown(list, { key: 'ArrowDown' });
  fireEvent.keyDown(list, { key: 'ArrowDown' });
  fireEvent.keyDown(list, { key: 'Enter' });
  expect(onChange).toHaveBeenCalledWith(2);
});

test('keyboard: arrows stop at the ends and End jumps to the last', () => {
  const { button, onChange } = setup(0);
  fireEvent.click(button);
  const list = screen.getByRole('listbox');
  fireEvent.keyDown(list, { key: 'ArrowUp' });
  fireEvent.keyDown(list, { key: 'Enter' });
  expect(onChange).toHaveBeenLastCalledWith(0);
  fireEvent.click(button);
  fireEvent.keyDown(screen.getByRole('listbox'), { key: 'End' });
  fireEvent.keyDown(screen.getByRole('listbox'), { key: 'Enter' });
  expect(onChange).toHaveBeenLastCalledWith(3);
});

test('Escape closes without choosing and keeps focus on the button', () => {
  const { button, onChange } = setup();
  fireEvent.click(button);
  fireEvent.keyDown(screen.getByRole('listbox'), { key: 'Escape' });
  expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  expect(onChange).not.toHaveBeenCalled();
  expect(button).toHaveFocus();
});

test('clicking outside closes it', () => {
  const { button } = setup();
  fireEvent.click(button);
  fireEvent.pointerDown(document.body);
  expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
});
