import { localDay } from './storage';

export type Cell = { day: string; count: number; level: 0 | 1 | 2 | 3 | 4; future: boolean };

// 0 = nothing, 4 = daily goal reached.
export function level(count: number, goal: number): Cell['level'] {
  if (count <= 0) return 0;
  const r = count / Math.max(1, goal);
  return r >= 1 ? 4 : r >= 0.5 ? 3 : r >= 0.25 ? 2 : 1;
}

function parse(day: string) {
  const [y, m, d] = day.split('-').map(Number);
  return new Date(y, m - 1, d);
}

// `weeks` columns of 7 days (Sunday first); the last column holds `today`.
export function buildCalendar(activity: Record<string, number>, today: string, goal: number, weeks = 20): Cell[][] {
  const t = parse(today);
  const start = new Date(t.getFullYear(), t.getMonth(), t.getDate() - t.getDay() - (weeks - 1) * 7);
  return Array.from({ length: weeks }, (_, w) =>
    Array.from({ length: 7 }, (_, d) => {
      const date = new Date(start.getFullYear(), start.getMonth(), start.getDate() + w * 7 + d);
      const day = localDay(date);
      const count = activity[day] ?? 0;
      return { day, count, level: level(count, goal), future: date > t };
    }),
  );
}
