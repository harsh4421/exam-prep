import { afterEach, expect, test, vi } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { useSubject, useSubjects } from './data';

const SUBJECTS = [{ id: 'sepm', name: 'SEPM', file: 'sepm.csv', modules: ['A', 'B'] }];
const CSV = 'module,level,question,a,b,c,d,answer,explanation\n1,easy,What is 1+1?,2,3,4,5,A,Sum\n2,tough,Bad row\n';

function mockFetch() {
  const f = vi.fn(async (url: string) => {
    if (url.endsWith('subjects.json')) return new Response(JSON.stringify(SUBJECTS));
    if (url.endsWith('sepm.csv')) return new Response(CSV);
    return new Response('nope', { status: 404 });
  });
  vi.stubGlobal('fetch', f);
  return f;
}

afterEach(() => vi.unstubAllGlobals());

test('useSubjects loads the list', async () => {
  mockFetch();
  const { result } = renderHook(() => useSubjects());
  await waitFor(() => expect(result.current.status).toBe('ok'));
  expect(result.current.subjects[0].id).toBe('sepm');
});

test('useSubject returns notfound for unknown id', async () => {
  mockFetch();
  const { result } = renderHook(() => useSubject('nope'));
  await waitFor(() => expect(result.current.status).toBe('notfound'));
});

test('useSubject decodes malformed id without throwing', async () => {
  mockFetch();
  const { result } = renderHook(() => useSubject('%'));
  await waitFor(() => expect(result.current.status).toBe('notfound'));
});

test('useSubject loads questions with shuffled options and warns on bad rows', async () => {
  mockFetch();
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
  const { result } = renderHook(() => useSubject('sepm'));
  await waitFor(() => expect(result.current.status).toBe('ok'));
  expect(result.current.questions).toHaveLength(1);
  const q = result.current.questions[0];
  expect(q.o[q.a]).toBe('2');
  expect(warn).toHaveBeenCalled();
});

test('useSubject reports error when the CSV fails to load', async () => {
  vi.stubGlobal('fetch', vi.fn(async (url: string) =>
    url.endsWith('subjects.json') ? new Response(JSON.stringify(SUBJECTS)) : new Response('x', { status: 500 })));
  const { result } = renderHook(() => useSubject('sepm'));
  await waitFor(() => expect(result.current.status).toBe('error'));
});
