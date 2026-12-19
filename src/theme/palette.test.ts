import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, test } from 'vitest';
import { contrast } from './contrast';
import { PAIRS } from './pairs';

const css = readFileSync(resolve(process.cwd(), 'src/styles/palette.css'), 'utf8');

function block(selector: string): Record<string, string> {
  const start = css.indexOf(selector + ' {');
  if (start < 0) throw new Error(`missing block ${selector}`);
  const body = css.slice(css.indexOf('{', start) + 1, css.indexOf('}', start));
  return Object.fromEntries([...body.matchAll(/--([a-z0-9-]+):\s*([^;]+);/g)].map((m) => [m[1], m[2].trim()]));
}

const ramps = block('html');
// Roles point at ramp colours; resolve them to hex so contrast can be computed.
const resolveAll = (t: Record<string, string>) =>
  Object.fromEntries(Object.entries(t).map(([k, v]) => [k, v.replace(/^var\(--([a-z0-9-]+)\)$/, (_m, n) => ramps[n] ?? v)]));
const dark = resolveAll(block(':root'));
const light = resolveAll(block(':root[data-theme="light"]'));
const lightAuto = resolveAll(block(':root:not([data-theme="dark"])'));


describe.each([['dark', dark], ['light', light]] as const)('%s palette', (_name, theme) => {
  test.each(PAIRS)('%s on %s is at least %s:1 (%s)', (fg, bg, min) => {
    expect(theme[fg], `--${fg} is defined`).toMatch(/^#[0-9a-f]{6}$/i);
    expect(theme[bg], `--${bg} is defined`).toMatch(/^#[0-9a-f]{6}$/i);
    expect(contrast(theme[fg], theme[bg])).toBeGreaterThanOrEqual(min);
  });
});

test('both themes define exactly the same tokens', () => {
  expect(Object.keys(light).sort()).toEqual(Object.keys(dark).sort());
  for (const k of ['bg', 'surface', 'surface-2', 'line', 'text', 'muted', 'accent', 'accent-hover', 'accent-ink', 'hl', 'hl-ink', 'ok', 'ok-ink', 'bad', 'bad-ink', 'info', 'pink', 'overlay']) {
    expect(dark, `dark --${k}`).toHaveProperty(k);
    expect(light, `light --${k}`).toHaveProperty(k);
  }
});

test('the automatic light theme matches the chosen light theme', () => {
  expect(lightAuto).toEqual(light);
});
