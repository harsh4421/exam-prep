import { useEffect, useState } from 'react';
import CometDial from '../../components/ui/CometDial';
import FoldSend from '../../components/ui/FoldSend';
import JellyRadio from '../../components/ui/JellyRadio';
import { contrast } from '../../theme/contrast';
import { PAIRS } from '../../theme/pairs';

const RAMPS: [string, string[]][] = [
  ['Night', ['night-950', 'night-900', 'night-800', 'night-700', 'night-400', 'night-100']],
  ['Paper', ['paper-0', 'paper-50', 'paper-100', 'paper-200', 'paper-600', 'paper-950']],
  ['Violet', ['violet-300', 'violet-400', 'violet-600', 'violet-700']],
  ['Gold', ['gold-200', 'gold-300']],
  ['Mint', ['mint-400', 'mint-700']],
  ['Rose', ['rose-400', 'rose-700']],
  ['Sky', ['sky-400', 'sky-600']],
  ['Pink', ['pink-400', 'pink-600']],
];

const ROLES: [string, string][] = [
  ['bg', 'Page background'], ['surface', 'Cards, dialogs, menus'], ['surface-2', 'Raised tiles, answer rows'], ['line', 'Borders and dividers'],
  ['text', 'Body text'], ['muted', 'Secondary text'],
  ['accent', 'Buttons, links, focus, progress'], ['accent-hover', 'Button on hover'], ['accent-ink', 'Text on an accent button'],
  ['hl', 'Highlighter: the right answer, today'], ['hl-ink', 'Text on the highlighter'],
  ['ok', 'Right answer, success'], ['ok-ink', 'Text on a success fill'],
  ['bad', 'Wrong answer, danger'], ['bad-ink', 'Text on a danger fill'],
  ['info', 'Glow and confetti'], ['pink', 'Confetti'],
];

// Reads a colour's real value from the page, so this page can never disagree with the stylesheet.
function read(name: string): string {
  const el = document.createElement('span');
  el.style.color = `var(--${name})`;
  document.body.appendChild(el);
  const c = getComputedStyle(el).color;
  el.remove();
  const m = c.match(/[\d.]+/g);
  if (!m) return c;
  if (m.length > 3 && +m[3] < 1) return c;
  return '#' + [0, 1, 2].map((i) => (+m[i]).toString(16).padStart(2, '0')).join('');
}

function useTheme() {
  const [n, setN] = useState(0);
  useEffect(() => {
    const bump = () => setN((x) => x + 1);
    const o = new MutationObserver(bump);
    o.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    const mq = window.matchMedia?.('(prefers-color-scheme: light)');
    mq?.addEventListener?.('change', bump);
    return () => { o.disconnect(); mq?.removeEventListener?.('change', bump); };
  }, []);
  return n;
}

function Swatch({ name, hex }: { name: string; hex: string }) {
  return <span aria-hidden="true" className="block h-14 rounded-xl border border-line" style={{ background: `var(--${name})` }} title={hex} />;
}

export default function Design() {
  useTheme();
  const [level, setLevel] = useState(2);
  const themeName = document.documentElement.dataset.theme === 'light' || (!document.documentElement.dataset.theme && window.matchMedia?.('(prefers-color-scheme: light)')?.matches) ? 'Paper' : 'Night';

  return (
    <div className="pt-8 pb-6 sm:pt-14">
      <h1 className="font-display text-[clamp(2.4rem,7vw,4.5rem)] font-extrabold leading-none">Colour palette</h1>
      <p className="mt-4 max-w-2xl text-lg text-muted">
        Every colour on this site comes from two layers: named ramps, then roles that say what each colour is for. Components only use roles.
        You are looking at the <strong className="text-text">{themeName}</strong> theme. Use the toggle at the top to see the other one.
      </p>

      <section className="mt-12" aria-labelledby="roles-h">
        <h2 id="roles-h" className="font-display text-2xl font-bold">Roles</h2>
        <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {ROLES.map(([name, use]) => (
            <li key={name} className="rounded-2xl border border-line bg-surface/80 p-3">
              <Swatch name={name} hex={read(name)} />
              <p className="mt-3 flex items-baseline justify-between gap-2"><code className="font-semibold">--{name}</code><span className="text-sm text-muted tabular-nums">{read(name)}</span></p>
              <p className="mt-0.5 text-sm text-muted">{use}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-14" aria-labelledby="ramps-h">
        <h2 id="ramps-h" className="font-display text-2xl font-bold">Ramps</h2>
        <p className="mt-2 text-muted">The raw colours. Only the palette file may use these directly.</p>
        <div className="mt-5 grid gap-5">
          {RAMPS.map(([group, names]) => (
            <div key={group}>
              <h3 className="mb-2 text-sm font-semibold text-muted">{group}</h3>
              <ul className="grid grid-cols-3 gap-3 sm:grid-cols-6">
                {names.map((n) => (
                  <li key={n}><Swatch name={n} hex={read(n)} /><p className="mt-1.5 text-xs"><code>{n}</code></p><p className="text-xs text-muted tabular-nums">{read(n)}</p></li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-14" aria-labelledby="contrast-h">
        <h2 id="contrast-h" className="font-display text-2xl font-bold">Contrast</h2>
        <p className="mt-2 text-muted">Every pairing the site uses, measured live. The build fails if any pairing in either theme drops below its target.</p>
        <div className="mt-5 overflow-x-auto rounded-2xl border border-line bg-surface/80">
          <table className="w-full min-w-[34rem] text-left text-sm">
            <thead className="text-muted"><tr><th className="p-3 font-semibold">Pairing</th><th className="p-3 font-semibold">Used for</th><th className="p-3 font-semibold">Ratio</th><th className="p-3 font-semibold">Target</th></tr></thead>
            <tbody>
              {PAIRS.map(([fg, bg, min, use]) => {
                const r = contrast(read(fg), read(bg));
                return (
                  <tr key={fg + bg} className="border-t border-line">
                    <td className="p-3"><span className="inline-block rounded-md px-2 py-0.5 font-semibold" style={{ color: `var(--${fg})`, background: `var(--${bg})`, outline: '1px solid var(--line)' }}>Aa</span> <code>{fg}</code> on <code>{bg}</code></td>
                    <td className="p-3 text-muted">{use}</td>
                    <td className="p-3 tabular-nums">{r.toFixed(1)}:1</td>
                    <td className="p-3"><span className={r >= min ? 'text-ok' : 'text-bad'}>{r >= min ? 'Pass' : 'Fail'}</span> <span className="text-muted">({min}:1)</span></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <section className="mt-14" aria-labelledby="use-h">
        <h2 id="use-h" className="font-display text-2xl font-bold">In use</h2>
        <div className="mt-5 grid gap-5 lg:grid-cols-2">
          <div className="rounded-3xl border border-line bg-surface/80 p-5">
            <h3 className="font-semibold">Buttons</h3>
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <button type="button" className="btn-primary h-11 rounded-xl px-4">Start practising</button>
              <button type="button" className="btn-secondary h-11 rounded-xl px-4">Cancel</button>
              <button type="button" className="btn-danger h-11 rounded-xl px-4">Quit and lose answers</button>
              <FoldSend onSend={() => {}} className="btn-primary h-11 rounded-xl px-4">Submit</FoldSend>
            </div>
          </div>
          <div className="rounded-3xl border border-line bg-surface/80 p-5">
            <h3 className="font-semibold">Level chooser</h3>
            <JellyRadio className="mt-4" label="Level demo" options={[{ value: 0, label: 'All' }, { value: 1, label: 'Easy' }, { value: 2, label: 'Medium' }, { value: 3, label: 'Hard' }]} value={level} onChange={setLevel} />
          </div>
          <div className="rounded-3xl border border-line bg-surface/80 p-5">
            <h3 className="font-semibold">Answer rows</h3>
            <div className="mt-4 grid gap-2.5 text-sm">
              <div className="flex items-center gap-3 rounded-2xl border border-line bg-surface-2/50 p-3"><span className="grid h-9 w-9 place-items-center rounded-xl bg-surface font-bold text-muted">A</span>Not chosen</div>
              <div className="flex items-center gap-3 rounded-2xl border border-ok/70 bg-ok/10 p-3"><span className="grid h-9 w-9 place-items-center rounded-xl bg-ok font-bold text-ok-ink">B</span><span className="hl">Right answer</span></div>
              <div className="flex items-center gap-3 rounded-2xl border border-bad/70 bg-bad/10 p-3"><span className="grid h-9 w-9 place-items-center rounded-xl bg-bad font-bold text-bad-ink">C</span>Wrong answer</div>
            </div>
          </div>
          <div className="rounded-3xl border border-line bg-surface/80 p-5">
            <h3 className="font-semibold">Progress dials</h3>
            <div className="mt-4 flex flex-wrap items-center gap-6">
              <CometDial value={0.62} size={96} label="62 percent"><span className="text-lg">62%</span></CometDial>
              <CometDial value={1} size={72} color="var(--ok)" label="Complete"><span className="text-sm">100%</span></CometDial>
              <CometDial value={0.2} size={56} label="20 percent"><span className="text-xs">20%</span></CometDial>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
