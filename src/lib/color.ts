// Reads a palette colour (for example "var(--accent)") as real [r, g, b] numbers, for canvas drawing.
export type RGB = [number, number, number];

export function probeColor(cssColor: string, fallback: RGB = [143, 124, 255]): RGB {
  const el = document.createElement('span');
  el.style.color = cssColor;
  document.body.appendChild(el);
  const m = getComputedStyle(el).color.match(/[\d.]+/g);
  el.remove();
  return m ? [+m[0], +m[1], +m[2]] : fallback;
}
