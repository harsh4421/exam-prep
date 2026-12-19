// Positions of the opaque pixels of a rendered word (RGBA data), sampled on a grid. These become the particles' homes.
export function sampleTargets(data: ArrayLike<number>, w: number, h: number, step: number): [number, number][] {
  const out: [number, number][] = [];
  const half = step > 1 ? Math.floor(step / 2) : 0;
  for (let y = half; y < h; y += step) {
    for (let x = half; x < w; x += step) {
      if (data[(y * w + x) * 4 + 3] > 128) out.push([x, y]);
    }
  }
  return out;
}

// The opening screen leaves when the data is ready and the word has had time to form, or at the latest after `max`.
export const splashDone = ({ elapsed, ready, min, max }: { elapsed: number; ready: boolean; min: number; max: number }): boolean =>
  elapsed >= max || (ready && elapsed >= min);
