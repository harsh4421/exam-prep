import { expect, test } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import ReviseCard from './ReviseCard';

const S = (id: string, name: string) => ({ id, name, file: `${id}.csv`, modules: [] }) as never;

test('the card links each subject with questions due straight to Revise today', () => {
  render(<MemoryRouter><ReviseCard items={[{ subject: S('sepm', 'SEPM'), due: 3 }, { subject: S('ml', 'ML'), due: 0 }]} /></MemoryRouter>);
  expect(screen.getByRole('heading').textContent).toBe('Revise today: 3 questions');
  const link = screen.getByRole('link', { name: /SEPM/ });
  expect(link.getAttribute('href')).toBe('/s/sepm?mode=revise');
  expect(screen.queryByRole('link', { name: /ML/ })).toBeNull();
});

test('nothing shows when nothing is due', () => {
  const { container } = render(<MemoryRouter><ReviseCard items={[{ subject: S('ml', 'ML'), due: 0 }]} /></MemoryRouter>);
  expect(container.innerHTML).toBe('');
});
