import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import ElectricLogo from './ui/ElectricLogo';
import CalmToggle from './CalmToggle';
import ThemeToggle from './ThemeToggle';

export default function Header() {
  // The logo crackles for a moment on arrival, then only while the pointer or keyboard is on it.
  const [live, setLive] = useState(true);
  useEffect(() => { const t = setTimeout(() => setLive(false), 2800); return () => clearTimeout(t); }, []);
  return (
    <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
      <Link
        to="/"
        aria-label="sprint, home"
        className="flex items-center gap-2.5 font-display text-[1.7rem] font-extrabold tracking-tight"
        onPointerEnter={() => setLive(true)} onPointerLeave={() => setLive(false)} onFocus={() => setLive(true)} onBlur={() => setLive(false)}
      >
        <ElectricLogo size={38} live={live} decorative />
        <span aria-hidden="true">sprint<span className="text-accent">.</span></span>
      </Link>
      <div className="flex items-center gap-2 sm:gap-3">
        <span className="mr-1 hidden text-muted sm:inline">MCQ practice</span>
        <CalmToggle />
        <ThemeToggle />
      </div>
    </header>
  );
}
