import { beforeEach, expect, test, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import ProgressBackup from './ProgressBackup';

beforeEach(() => localStorage.clear());

const file = (text: string) => new File([text], 'backup.json', { type: 'application/json' });

test('back up downloads a dated file of the progress', () => {
  localStorage.setItem('mcq:ml', '{"a":1}');
  const urls: Blob[] = [];
  URL.createObjectURL = vi.fn((b: Blob) => { urls.push(b); return 'blob:x'; });
  URL.revokeObjectURL = vi.fn();
  const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
  render(<ProgressBackup />);
  fireEvent.click(screen.getByRole('button', { name: 'Back up progress' }));
  expect(click).toHaveBeenCalled();
  expect(urls).toHaveLength(1);
  expect(screen.getByRole('status')).toHaveTextContent(/Saved sprint-progress-\d{4}-\d{2}-\d{2}\.json/);
});

test('a wrong file is refused with the reason, and nothing changes', async () => {
  render(<ProgressBackup />);
  fireEvent.change(screen.getByLabelText('Restore from a backup'), { target: { files: [file('hello')] } });
  await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('This file is not a sprint backup.'));
  expect(localStorage.length).toBe(0);
});

test('a good file asks first, then restores and reloads', async () => {
  const reload = vi.fn();
  Object.defineProperty(window, 'location', { value: { ...window.location, reload }, configurable: true });
  localStorage.setItem('mcq:sepm', '{"old":1}');
  render(<ProgressBackup />);
  const backup = JSON.stringify({ app: 'sprint', version: 1, exportedAt: '2026-12-01T09:00:00.000Z', data: { 'mcq:sepm': '{"a":1,"b":0}' } });
  fireEvent.change(screen.getByLabelText('Restore from a backup'), { target: { files: [file(backup)] } });
  await waitFor(() => expect(screen.getByText(/1 subject, 2 answered questions/)).toBeInTheDocument());
  expect(localStorage.getItem('mcq:sepm')).toBe('{"old":1}'); // nothing written before confirming
  fireEvent.click(screen.getByRole('button', { name: 'Restore', hidden: true }));
  expect(localStorage.getItem('mcq:sepm')).toBe('{"a":1,"b":0}');
  expect(reload).toHaveBeenCalled();
});
