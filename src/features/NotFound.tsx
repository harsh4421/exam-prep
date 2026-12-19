import { Link } from 'react-router';

export default function NotFound({ message = 'This page doesn’t exist.' }: { message?: string }) {
  return (
    <section className="mx-auto mt-16 max-w-md rounded-3xl border border-line bg-surface p-8 text-center">
      <h1 className="font-display text-3xl font-bold">Subject not found</h1>
      <p className="mt-3 text-muted">{message} Check the link, or pick a subject from the home page.</p>
      <Link to="/" className="mt-6 inline-flex h-12 items-center rounded-xl bg-accent px-5 font-semibold text-accent-ink">Go to all subjects</Link>
    </section>
  );
}
