// If any part of the app crashes, students get a way out instead of a blank page.
// Their progress lives in localStorage, which a crash does not touch.
import { Component, type ReactNode } from 'react';

const ISSUES = 'https://github.com/harsh4421/exam-prep/issues/new';

export default class CrashScreen extends Component<{ children: ReactNode }, { error: Error | null }> {
  state = { error: null as Error | null };

  static getDerivedStateFromError(error: Error) {
    return { error };
  }

  componentDidCatch(error: Error) {
    console.error('sprint crashed:', error);
  }

  render() {
    const { error } = this.state;
    if (!error) return this.props.children;
    const report = `${ISSUES}?title=${encodeURIComponent('The site crashed')}&body=${encodeURIComponent(`Page: ${location.hash || '#/'}\nError: ${error.message}\n\nWhat I was doing:\n`)}`;
    return (
      <div role="alert" className="mx-auto grid min-h-[100svh] max-w-lg place-content-center gap-4 px-6 text-center">
        <h1 className="font-display text-3xl font-extrabold">Something went wrong</h1>
        <p className="text-muted">This page stopped working. Your progress is safe, because it is saved on this device. Reloading usually fixes it.</p>
        <div className="mt-2 flex flex-wrap justify-center gap-3">
          <button type="button" onClick={() => location.reload()} className="btn-primary h-11 rounded-xl px-5 font-semibold">Reload the page</button>
          <a href="#/" onClick={(e) => { e.preventDefault(); location.hash = '#/'; location.reload(); }} className="grid h-11 place-items-center rounded-xl border border-line px-5 font-semibold">Go to the home page</a>
        </div>
        <a href={report} target="_blank" rel="noreferrer" className="text-sm text-muted underline underline-offset-4 hover:text-text">Report the problem</a>
      </div>
    );
  }
}
