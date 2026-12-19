// A glass keycap: a translucent bevelled key that presses down and glows in the state's colour.
// Inspired by React Bits Pro "Glass Keys"; written from scratch for this site (CSS only, no 3D library).
// Solid states (picked, right, wrong) keep the palette's checked text-on-fill pairs, so the legend always stays readable.
import type { ReactNode } from 'react';

export type KeyTone = 'idle' | 'picked' | 'right' | 'wrong' | 'dim';

export default function GlassKey({ tone = 'idle', small, children, className = '' }: {
  tone?: KeyTone; small?: boolean; children: ReactNode; className?: string;
}) {
  return <span className={`glass-key ${small ? 'glass-key-sm' : ''} ${className}`} data-tone={tone}>{children}</span>;
}

// "A–D answer   ← → move": the shortcuts, shown as keycaps. Desktop only, since touch screens have no keyboard.
export function KeyHints({ items }: { items: { keys: string[]; label: string }[] }) {
  return (
    <ul aria-label="Keyboard shortcuts" className="hidden items-center justify-center gap-x-6 gap-y-2 text-sm text-muted md:flex md:flex-wrap">
      {items.map((it) => (
        <li key={it.label} className="flex items-center gap-2">
          <span className="flex gap-1">{it.keys.map((k) => <kbd key={k} className="contents font-sans"><GlassKey small>{k}</GlassKey></kbd>)}</span>
          {it.label}
        </li>
      ))}
    </ul>
  );
}
