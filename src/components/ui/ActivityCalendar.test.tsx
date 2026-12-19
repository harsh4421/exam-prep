import { expect, test } from 'vitest';
import { render, screen } from '@testing-library/react';
import ActivityCalendar from './ActivityCalendar';

test('renders 20 weeks of cells, marks today and summarises activity', () => {
  const { container } = render(<ActivityCalendar activity={{ '2026-12-19': 25, '2026-12-18': 3 }} goal={20} today="2026-12-19" />);
  expect(container.querySelectorAll('[data-day]').length).toBe(140);
  expect(container.querySelector('[data-day="2026-12-19"]')).toHaveAttribute('data-today', 'true');
  expect(container.querySelector('[data-day="2026-12-19"]')).toHaveAttribute('data-l', '4');
  expect(screen.getByText(/28 answers/)).toBeInTheDocument();
  expect(screen.getByText(/2 days/)).toBeInTheDocument();
});

test('an empty calendar invites the student to start', () => {
  render(<ActivityCalendar activity={{}} goal={20} today="2026-12-19" />);
  expect(screen.getByText(/Answer a question to light up today/)).toBeInTheDocument();
});
