import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { Subject } from '../../lib/data';
import { buildMock, legacyOrder, type Q } from '../../lib/quiz';
import { recordReview } from '../../lib/review';
import { addMock, loadAnswers, loadV2, recordActivity, saveAnswer, saveSite, saveV2, type MockRecord, type MockState } from '../../lib/storage';
import { scoreMock, timeLeft } from './mockLogic';

// Runs one mock exam: start or resume, answer, flag, submit. State is saved on every change
// so a reload (or a phone killing the tab) returns to the same question with the same answers.
// In memory a mock's answers are shown positions; on disk they are the option's place in the file,
// so a new option order never moves a saved answer.
const fileOrder = (q: Q) => q.p ?? [0, 1, 2, 3];

function toSaved(s: MockState, byKey: Record<string, Q>): MockState {
  const ans = Object.fromEntries(Object.entries(s.ans).map(([k, i]) => [k, byKey[k] ? fileOrder(byKey[k])[i] : i]));
  return { ...s, ans, orig: true };
}

function fromSaved(s: MockState, byKey: Record<string, Q>): MockState {
  const ans = Object.fromEntries(Object.entries(s.ans).map(([k, i]) => {
    const q = byKey[k];
    if (!q) return [k, i];
    const order = fileOrder(q);
    if (s.orig) return [k, order.indexOf(i)];
    // Saved under the old order: find the file option that sat at that place, then where it is shown now.
    const file = order.map((_, j) => order.indexOf(j)).map((shownAt) => q.o[shownAt]);
    return [k, order.indexOf(legacyOrder({ ...q, o: file })[i])];
  }));
  const { orig: _, ...rest } = s;
  return { ...rest, ans };
}

export function useMock(subject: Subject, questions: Q[]) {
  const byKey = useMemo(() => Object.fromEntries(questions.map((q) => [q.key, q])), [questions]);
  const [state, setState] = useState<MockState | null>(() => {
    const m = loadV2(subject.id).inProgressMock;
    return m && !m.done && m.ids.length && m.ids.every((k) => k in byKey) ? fromSaved(m, byKey) : null;
  });
  const [result, setResult] = useState<{ record: MockRecord; state: MockState } | null>(null);
  const [now, setNow] = useState(() => Date.now());
  // Latest state for event handlers; side effects stay out of state updaters (React may run those twice).
  const current = useRef(state);
  current.current = state;

  const update = useCallback((fn: (s: MockState) => MockState) => {
    const s = current.current;
    if (!s) return;
    const next = fn(s);
    current.current = next;
    saveV2(subject.id, { inProgressMock: toSaved(next, byKey) });
    setState(next);
  }, [subject.id, byKey]);

  const start = useCallback((moduleFilter: number) => {
    const ids = buildMock(questions, subject.modules.length, moduleFilter).map((q) => q.key);
    const s: MockState = { ids, ans: {}, flags: [], pos: 0, start: Date.now(), done: false, ...(subject.mockMinutes ? { minutes: subject.mockMinutes } : {}) };
    saveV2(subject.id, { inProgressMock: toSaved(s, byKey) });
    setResult(null);
    setNow(Date.now());
    setState(s);
  }, [questions, byKey, subject.id, subject.modules.length, subject.mockMinutes]);

  const submit = useCallback(() => {
    const s = current.current;
    if (!s) return;
    current.current = null;
    const record = scoreMock(s, byKey);
    for (const k of s.ids) {
      if (k in s.ans) {
        recordReview(subject.id, k, s.ans[k] === byKey[k].a, loadAnswers(subject.id)[k]);
        saveAnswer(subject.id, k, s.ans[k] === byKey[k].a);
        recordActivity();
      }
    }
    saveSite({ lastSubject: subject.id });
    addMock(subject.id, record);
    setResult({ record, state: { ...s, done: true } });
    setState(null);
  }, [byKey, subject.id]);

  const abandon = useCallback(() => {
    saveV2(subject.id, { inProgressMock: undefined });
    setState(null);
  }, [subject.id]);

  const left = state ? timeLeft(state.start, now, state.minutes) : null;

  useEffect(() => {
    if (!state) return;
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, [state]);

  useEffect(() => {
    if (state && left === 0) submit();
  }, [state, left, submit]);

  return {
    state, result, byKey, now, left,
    history: loadV2(subject.id).mocks,
    start, submit, abandon,
    answer: (i: number) => update((s) => ({ ...s, ans: { ...s.ans, [s.ids[s.pos]]: i } })),
    go: (pos: number) => update((s) => ({ ...s, pos: Math.max(0, Math.min(s.ids.length - 1, pos)) })),
    toggleFlag: () => update((s) => {
      const k = s.ids[s.pos];
      return { ...s, flags: s.flags.includes(k) ? s.flags.filter((f) => f !== k) : [...s.flags, k] };
    }),
    clearResult: () => setResult(null),
  };
}
