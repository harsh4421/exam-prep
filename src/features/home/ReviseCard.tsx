import { Link } from 'react-router';
import type { Subject } from '../../lib/data';

export type DueCount = { subject: Subject; due: number };

// Shown on the home page only when something is due: questions the student got wrong, back for another try.
export default function ReviseCard({ items }: { items: DueCount[] }) {
  const due = items.filter((x) => x.due > 0);
  if (!due.length) return null;
  const total = due.reduce((n, x) => n + x.due, 0);
  return (
    <section aria-labelledby="revise-h" className="mb-5 rounded-3xl border border-hl/40 bg-hl/10 p-4 sm:p-5">
      <h3 id="revise-h" className="font-display text-lg font-bold">Revise today: {total} question{total === 1 ? '' : 's'}</h3>
      <p className="text-sm text-muted">Ones you got wrong, back after 1, 3 and 7 days. Get them right to clear them.</p>
      <ul className="mt-3 flex flex-wrap gap-2">
        {due.map(({ subject, due: n }) => (
          <li key={subject.id}>
            <Link to={`/s/${encodeURIComponent(subject.id)}?mode=revise`} className="inline-flex h-11 items-center gap-2 rounded-xl bg-surface px-4 text-sm font-semibold hover:bg-surface-2">
              {subject.name}<span className="tabular-nums text-muted">{n}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
