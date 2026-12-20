// Everything a student's progress needs, kept on their device in localStorage.
// mcq:<id> keeps the original site's format ({questionKey: 0|1}) so old progress carries over.

export type Answers = Record<string, 0 | 1>;
export type MockRecord = { date: string; score: number; total: number; seconds: number; byModule: Record<number, [number, number]> };
export type MockState = { ids: string[]; ans: Record<string, number>; flags: string[]; pos: number; start: number; done: boolean;
  // Time limit fixed when the mock started; none means the timer counts up.
  minutes?: number;
  // Answers are saved as the option's place in the subject file. Mocks saved before this flag used the old shown order.
  orig?: true };
export type V2 = { bookmarks: string[]; mocks: MockRecord[]; lastMode?: string; inProgressMock?: MockState };
export type Site = {
  theme?: 'dark' | 'light';
  calm?: boolean;
  streak: { lastDay: string; count: number };
  daily: { day: string; answered: number; goal: number };
  lastSubject?: string;
  activity?: Record<string, number>;
};

const MAX_MOCKS = 20;
const DAILY_GOAL = 20;

function read<T extends object>(key: string): Partial<T> {
  try {
    const v = JSON.parse(localStorage.getItem(key) || '{}');
    return v && typeof v === 'object' && !Array.isArray(v) ? v : {};
  } catch {
    return {};
  }
}

function write(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage full or blocked: keep working for this visit */
  }
}

export function localDay(d = new Date()): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

export function loadAnswers(id: string): Answers {
  return read<Answers>(`mcq:${id}`) as Answers;
}

export function saveAnswer(id: string, key: string, correct: boolean) {
  const a = loadAnswers(id);
  a[key] = correct ? 1 : 0;
  write(`mcq:${id}`, a);
}

export function loadV2(id: string): V2 {
  const v = read<V2>(`mcq:${id}:v2`);
  return {
    ...v,
    bookmarks: Array.isArray(v.bookmarks) ? v.bookmarks : [],
    mocks: Array.isArray(v.mocks) ? v.mocks : [],
  };
}

export function saveV2(id: string, patch: Partial<V2>) {
  write(`mcq:${id}:v2`, { ...loadV2(id), ...patch });
}

export function toggleBookmark(id: string, key: string): string[] {
  const b = loadV2(id).bookmarks;
  const next = b.includes(key) ? b.filter((k) => k !== key) : [...b, key];
  saveV2(id, { bookmarks: next });
  return next;
}

export function addMock(id: string, r: MockRecord): MockRecord[] {
  const mocks = [...loadV2(id).mocks, r].slice(-MAX_MOCKS);
  saveV2(id, { mocks, inProgressMock: undefined });
  return mocks;
}

export function loadSite(): Site {
  const s = read<Site>('mcq:site');
  return {
    ...s,
    streak: s.streak && typeof s.streak.count === 'number' ? s.streak : { lastDay: '', count: 0 },
    daily: s.daily && typeof s.daily.answered === 'number' ? s.daily : { day: '', answered: 0, goal: DAILY_GOAL },
    activity: s.activity && typeof s.activity === 'object' && !Array.isArray(s.activity) ? s.activity : {},
  };
}

export function saveSite(patch: Partial<Site>) {
  write('mcq:site', { ...loadSite(), ...patch });
}

function parseDay(day: string): Date {
  const [y, m, d] = day.split('-').map(Number);
  return new Date(y, m - 1, d);
}

function dayBefore(day: string): string {
  const [y, m, d] = day.split('-').map(Number);
  return localDay(new Date(y, m - 1, d - 1));
}

// Call once per answered question with the student's local date.
export function recordActivity(today: string = localDay()): Site {
  const s = loadSite();
  if (s.streak.lastDay !== today) {
    s.streak = { lastDay: today, count: s.streak.lastDay === dayBefore(today) ? s.streak.count + 1 : 1 };
  }
  s.daily = s.daily.day === today ? { ...s.daily, answered: s.daily.answered + 1 } : { day: today, answered: 1, goal: s.daily.goal || DAILY_GOAL };
  // Per-day counts for the activity calendar; keep roughly the last 20 weeks.
  const log = { ...s.activity, [today]: (s.activity?.[today] ?? 0) + 1 };
  const base = parseDay(today);
  for (const d of Object.keys(log)) if (parseDay(d) < new Date(base.getFullYear(), base.getMonth(), base.getDate() - 140)) delete log[d];
  s.activity = log;
  write('mcq:site', s);
  return s;
}

// Clears one subject's answers, bookmarks, mocks and revision schedule. Streaks and the daily goal are kept.
export function resetSubject(id: string) {
  try {
    localStorage.removeItem(`mcq:${id}`);
    localStorage.removeItem(`mcq:${id}:v2`);
    localStorage.removeItem(`mcq:${id}:review`);
  } catch {
    /* nothing to clear */
  }
}
