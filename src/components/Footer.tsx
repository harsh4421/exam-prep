import { Link } from 'react-router';
import TechText from './ui/TechText';

export default function Footer() {
  return (
    <footer className="mx-auto mt-24 w-full max-w-6xl px-4 pb-28 sm:px-6 md:pb-14">
      <div className="border-t border-line pt-10">
        <div className="font-display text-[clamp(3.4rem,17vw,11rem)] font-extrabold leading-[0.95] tracking-tight text-text/90">
          <TechText text="sprint." />
        </div>
        <div className="mt-8 flex flex-col gap-6 text-sm text-muted sm:flex-row sm:items-end sm:justify-between">
          <p className="max-w-sm">Free practice for exam season. Your answers stay on this device, so there is nothing to sign up for.</p>
          <nav aria-label="Footer" className="flex flex-wrap gap-x-6 gap-y-2">
            <Link to="/" className="hover:text-text">Home</Link>
            <Link to="/design" className="hover:text-text">Colour palette</Link>
            <a href="https://github.com/harsh4421/exam-prep/issues/new" className="hover:text-text" target="_blank" rel="noreferrer">Report a mistake</a>
          </nav>
        </div>
        <p className="mt-6 text-xs text-muted">Tip: move your pointer, or drag a finger, across the big letters.</p>
      </div>
    </footer>
  );
}
