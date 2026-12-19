// Slow-moving strip of topics. Decorative, so hidden from screen readers.
export default function Marquee({ items }: { items: string[] }) {
  if (!items.length) return null;
  const row = (k: string) => items.map((t, i) => (
    <span key={`${k}${i}`} className="inline-flex shrink-0 items-center gap-2 rounded-full border border-line bg-surface/70 px-4 py-2 text-sm text-muted backdrop-blur-sm">
      <span className="h-1.5 w-1.5 rounded-full bg-accent" />{t}
    </span>
  ));
  return (
    <div className="marquee" aria-hidden="true">
      <div className="marquee-track">{row('a')}{row('b')}</div>
    </div>
  );
}
