import { Link } from 'react-router';
import type { ContinueTarget } from './continue';

const MODE_NAME: Record<string, string> = { practice: 'Practice', revise: 'Revise today', mistakes: 'My mistakes', bookmarks: 'Bookmarks', weak: 'Weak spots' };

export default function ContinueCard({ target }: { target: ContinueTarget }) {
  const id = encodeURIComponent(target.subject.id);
  const to = target.mock ? `/s/${id}/mock` : `/s/${id}`;
  const detail = target.mock ? `Mock exam in progress · ${target.answered}/${target.total} answered` : MODE_NAME[target.mode] ?? 'Practice';
  return (
    <Link
      to={to}
      className="group mb-5 flex items-center gap-4 rounded-3xl border border-accent/40 bg-accent/10 p-4 pr-5 transition-colors hover:bg-accent/15 sm:p-5"
    >
      <span aria-hidden="true" className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-accent text-accent-ink">
        <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><path d="M8 5.5v13l10.5-6.5z" /></svg>
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm text-muted">Continue where you left off</span>
        <span className="block truncate font-display text-lg font-bold">{target.subject.name}</span>
        <span className="block text-sm text-muted">{detail}</span>
      </span>
      <svg aria-hidden="true" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" className="shrink-0 text-muted transition-transform group-hover:translate-x-1"><path d="M9 6l6 6-6 6" /></svg>
    </Link>
  );
}
