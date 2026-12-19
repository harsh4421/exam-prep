import type { Subject } from '../../lib/data';
import { loadSite, loadV2 } from '../../lib/storage';

export type ContinueTarget =
  | { subject: Subject; mode: string; mock: false }
  | { subject: Subject; mode: string; mock: true; answered: number; total: number };

// Where "Continue where you left off" should take the student, or null if they haven't started.
export function continueTarget(subjects: Subject[]): ContinueTarget | null {
  const id = loadSite().lastSubject;
  const subject = subjects.find((s) => s.id === id);
  if (!subject) return null;
  const v = loadV2(subject.id);
  const mode = v.lastMode ?? 'practice';
  const m = v.inProgressMock;
  if (m && !m.done && m.ids.length) return { subject, mode, mock: true, answered: Object.keys(m.ans).length, total: m.ids.length };
  return { subject, mode, mock: false };
}
