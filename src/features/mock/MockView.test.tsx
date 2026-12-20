import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router';
import Mock from './Mock';
import Result from './Result';
import { loadV2, saveV2 } from '../../lib/storage';
import { arrangeOptions, parseCSV, shuffleOptions, toQuestions } from '../../lib/quiz';

const SUBJECTS = [{ id: 't', name: 'Test', file: 't.csv', modules: ['One'] }];
const CSV = 'module,level,question,a,b,c,d,answer,explanation\n' +
  Array.from({ length: 3 }, (_, i) => `1,easy,Question number ${i}?,right${i},w1,w2,w3,A,because`).join('\n');
const QS = toQuestions(parseCSV(CSV), 1).questions;

beforeEach(() => {
  localStorage.clear();
  vi.stubGlobal('fetch', vi.fn(async (url: string) => new Response(url.endsWith('.json') ? JSON.stringify(SUBJECTS) : CSV)));
  saveV2('t', { inProgressMock: { ids: QS.map((q) => q.key), ans: {}, flags: [], pos: 0, start: Date.now(), done: false } });
});
afterEach(() => vi.unstubAllGlobals());

function renderMock() {
  return render(<MemoryRouter initialEntries={['/s/t/mock']}><Routes><Route path="/s/:id/mock" element={<Mock />} /></Routes></MemoryRouter>);
}

test('Quit mock asks before throwing the exam away', async () => {
  renderMock();
  fireEvent.click(await screen.findByRole('button', { name: 'Quit mock' }));
  expect(loadV2('t').inProgressMock).toBeDefined();
  expect(screen.getByText('Quit this mock?')).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Quit and lose answers', hidden: true }));
  await waitFor(() => expect(loadV2('t').inProgressMock).toBeUndefined());
});

test('keys A–D answer and arrows move in a mock', async () => {
  renderMock();
  await screen.findByRole('button', { name: 'Quit mock' });
  fireEvent.keyDown(window, { key: 'b' });
  // Saved as the option's place in the file, so a later change of option order can't move it.
  const shown = arrangeOptions(QS)[0];
  await waitFor(() => expect(loadV2('t').inProgressMock!.ans).toEqual({ [QS[0].key]: shown.p![1] }));
  expect(loadV2('t').inProgressMock!.orig).toBe(true);
  fireEvent.keyDown(window, { key: 'ArrowRight' });
  await waitFor(() => expect(loadV2('t').inProgressMock!.pos).toBe(1));
});

test('the All questions sheet is a native dialog', async () => {
  renderMock();
  fireEvent.click(await screen.findByRole('button', { name: 'All questions' }));
  const sheet = document.querySelector('dialog[aria-label="All questions"]');
  expect(sheet).not.toBeNull();
});

test('Practise my mistakes only appears when an answered question was wrong', () => {
  const byKey = Object.fromEntries(QS.map((q) => [q.key, q]));
  const rec = { date: 'd', score: 0, total: 3, seconds: 1, byModule: { 1: [0, 3] as [number, number] } };
  const unansweredOnly = { ids: QS.map((q) => q.key), ans: {}, flags: [], pos: 0, start: 0, done: true };
  const { rerender } = render(<Result record={rec} state={unansweredOnly} byKey={byKey} modules={['One']} onMistakes={() => {}} onNew={() => {}} />);
  expect(screen.queryByRole('button', { name: 'Practise my mistakes' })).toBeNull();
  const wrongPick = QS[0].a === 0 ? 1 : 0;
  rerender(<Result record={rec} state={{ ...unansweredOnly, ans: { [QS[0].key]: wrongPick } }} byKey={byKey} modules={['One']} onMistakes={() => {}} onNew={() => {}} />);
  expect(screen.getByRole('button', { name: 'Practise my mistakes' })).toBeInTheDocument();
});

const SAVED = () => ({ ids: QS.map((q) => q.key), ans: {}, flags: [], pos: 0, done: false });

test('a timed mock counts down from the subject limit and submits itself at zero', async () => {
  vi.stubGlobal('fetch', vi.fn(async (url: string) => new Response(url.endsWith('.json') ? JSON.stringify([{ ...SUBJECTS[0], mockMinutes: 30 }]) : CSV)));
  localStorage.clear();
  renderMock();
  fireEvent.click(await screen.findByRole('button', { name: 'Start mock exam' }));
  expect(await screen.findByRole('timer', { name: 'Time left' })).toHaveTextContent('30:00');
  expect(loadV2('t').inProgressMock!.minutes).toBe(30);
  saveV2('t', { inProgressMock: { ...SAVED(), start: Date.now() - 31 * 60_000, minutes: 30 } });
  renderMock();
  await waitFor(() => expect(loadV2('t').mocks.at(-1)?.seconds).toBe(30 * 60));
});

test('a mock started before the time limit existed keeps counting up', async () => {
  vi.stubGlobal('fetch', vi.fn(async (url: string) => new Response(url.endsWith('.json') ? JSON.stringify([{ ...SUBJECTS[0], mockMinutes: 30 }]) : CSV)));
  saveV2('t', { inProgressMock: { ...SAVED(), start: Date.now() - 45 * 60_000 } });
  renderMock();
  expect(await screen.findByRole('timer', { name: 'Time taken' })).toBeInTheDocument();
  expect(loadV2('t').inProgressMock).toBeDefined();
});

test('a mock saved under the old option order keeps each answer on the option the student picked', async () => {
  const old = shuffleOptions(QS[0]);
  const pickedText = old.o.find((t) => t !== old.o[arrangeOptions(QS)[0].o.indexOf(t)])!;
  saveV2('t', { inProgressMock: { ids: QS.map((q) => q.key), ans: { [QS[0].key]: old.o.indexOf(pickedText) }, flags: [], pos: 0, start: Date.now(), done: false } });
  renderMock();
  const btn = (await screen.findByText(pickedText)).closest('button')!;
  expect(btn).toHaveAttribute('aria-pressed', 'true');
  expect(screen.getAllByRole('button', { pressed: true })).toHaveLength(1);
});
