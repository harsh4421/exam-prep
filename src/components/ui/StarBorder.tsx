// A light that travels around a button's edge. Inspired by React Bits "Star Border"; written from scratch.
import type { ReactNode } from 'react';

export default function StarBorder({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <span className={`star-border ${className}`}><span className="star-inner">{children}</span></span>;
}
