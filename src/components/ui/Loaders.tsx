// Small loaders in the style of Loading UI's "text-shimmer" and "bouncing-dots".
export function TextShimmer({ children }: { children: string }) {
  return <span className="text-shimmer font-medium">{children}</span>;
}

export function BouncingDots() {
  return (
    <span aria-hidden="true" className="inline-flex items-end gap-1">
      {[0, 1, 2].map((i) => <span key={i} className="dot-bounce h-1.5 w-1.5 rounded-full bg-accent" style={{ animationDelay: `${i * 0.14}s` }} />)}
    </span>
  );
}

export function LoadingLine({ label }: { label: string }) {
  return (
    <p role="status" className="mb-4 flex items-center gap-2.5 text-sm">
      <BouncingDots />
      <TextShimmer>{label}</TextShimmer>
    </p>
  );
}
