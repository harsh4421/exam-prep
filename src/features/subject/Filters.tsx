import { useState } from 'react';
import JellyRadio from '../../components/ui/JellyRadio';
import ModulePicker from '../../components/ui/ModulePicker';
import { LEVEL } from './QuestionCard';

const LEVELS = [{ value: 0, label: 'All' }, { value: 1, label: LEVEL[1] }, { value: 2, label: LEVEL[2] }, { value: 3, label: LEVEL[3] }];

export default function Filters({ modules, mod, diff, onMod, onDiff, showLevel = true }: {
  modules: string[]; mod: number; diff: number; onMod: (m: number) => void; onDiff: (d: number) => void; showLevel?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const summary = [mod ? `Module ${mod}` : 'All modules', showLevel ? (diff ? LEVEL[diff as 1 | 2 | 3] : 'All levels') : null].filter(Boolean).join(', ');
  return (
    <div className="relative z-20 rounded-3xl border border-line bg-surface/80 backdrop-blur-sm">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="flex h-12 w-full items-center justify-between px-4 text-sm md:hidden"
      >
        <span><span className="font-semibold">Filters</span> <span className="text-muted">· {summary}</span></span>
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" className={`transition-transform ${open ? 'rotate-180' : ''}`}><path d="M6 9l6 6 6-6" /></svg>
      </button>
      <div className={`${open ? 'flex' : 'hidden'} flex-col gap-3 px-3 pb-3 md:flex md:flex-row md:flex-wrap md:items-center md:p-2.5`}>
        <ModulePicker modules={modules} value={mod} onChange={onMod} />
        {showLevel && <JellyRadio label="Level" options={LEVELS} value={diff} onChange={onDiff} className="md:ml-auto" />}
      </div>
    </div>
  );
}
