import { Link } from 'react-router';
import ThemeToggle from './ThemeToggle';

export default function Header() {
  return (
    <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
      <Link to="/" className="flex items-center gap-2.5 font-display text-lg font-bold tracking-tight">
        <span aria-hidden="true" className="grid h-8 w-8 place-items-center rounded-lg bg-accent text-accent-ink">
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M4 12.5l5 5L20 6.5" /></svg>
        </span>
        Exam Prep
      </Link>
      <ThemeToggle />
    </header>
  );
}
