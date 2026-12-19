// Loads subjects.json and a subject's CSV from public/subjects at runtime,
// so adding a subject never needs a code change.
import { useEffect, useState } from 'react';
import { parseCSV, shuffleOptions, toQuestions, type Q } from './quiz';

export type Subject = {
  id: string;
  name: string;
  note?: string;
  file: string;
  modules: string[];
  tips?: string;
  mockMinutes?: number;
};

const BASE = import.meta.env.BASE_URL;

async function getJSON<T>(path: string): Promise<T> {
  const r = await fetch(BASE + path);
  if (!r.ok) throw new Error(`${path}: ${r.status}`);
  return r.json();
}

async function getText(path: string): Promise<string> {
  const r = await fetch(BASE + path);
  if (!r.ok) throw new Error(`${path}: ${r.status}`);
  return r.text();
}

export function safeDecode(s: string): string {
  try {
    return decodeURIComponent(s);
  } catch {
    return s;
  }
}

export function useSubjects() {
  const [state, setState] = useState<{ status: 'loading' | 'ok' | 'error'; subjects: Subject[] }>({ status: 'loading', subjects: [] });
  useEffect(() => {
    let live = true;
    getJSON<Subject[]>('subjects/subjects.json')
      .then((subjects) => live && setState({ status: 'ok', subjects }))
      .catch(() => live && setState({ status: 'error', subjects: [] }));
    return () => { live = false; };
  }, []);
  return state;
}

export type SubjectState = { status: 'loading' | 'ok' | 'notfound' | 'error'; subject?: Subject; questions: Q[] };

export function useSubject(rawId: string | undefined): SubjectState {
  const id = safeDecode(rawId ?? '');
  const [state, setState] = useState<SubjectState>({ status: 'loading', questions: [] });
  useEffect(() => {
    let live = true;
    setState({ status: 'loading', questions: [] });
    (async () => {
      const list = await getJSON<Subject[]>('subjects/subjects.json');
      const subject = list.find((s) => s.id === id);
      if (!subject) return live && setState({ status: 'notfound', questions: [] });
      const { questions, errors } = toQuestions(parseCSV(await getText('subjects/' + subject.file)), subject.modules.length);
      errors.forEach((e) => console.warn(`${subject.file} ${e}`));
      if (live) setState({ status: 'ok', subject, questions: questions.map(shuffleOptions) });
    })().catch(() => live && setState({ status: 'error', questions: [] }));
    return () => { live = false; };
  }, [id]);
  return state;
}

export function useSite() {
  const [site, setSite] = useState<{ reportUrl?: string }>({});
  useEffect(() => {
    getJSON<{ reportUrl?: string }>('site.json').then(setSite).catch(() => {});
  }, []);
  return site;
}

// Questions for several subjects at once (home page counts and progress rings).
export function useQuestionsFor(subjects: Subject[]): Record<string, Q[]> {
  const [map, setMap] = useState<Record<string, Q[]>>({});
  const ids = subjects.map((s) => s.id).join('|');
  useEffect(() => {
    let live = true;
    subjects.forEach((s) => {
      getText('subjects/' + s.file)
        .then((t) => {
          const { questions } = toQuestions(parseCSV(t), s.modules.length);
          if (live) setMap((m) => ({ ...m, [s.id]: questions }));
        })
        .catch(() => {});
    });
    return () => { live = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ids]);
  return map;
}
