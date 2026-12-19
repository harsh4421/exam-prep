// "Your progress": back it up to a file, or restore it on this or another device. Lives in the footer, on every page.
import { useRef, useState } from 'react';
import { applyBackup, backupFileName, makeBackup, readBackup, type Backup } from '../lib/backup';
import ConfirmDialog from '../features/subject/ConfirmDialog';

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

export default function ProgressBackup() {
  const [message, setMessage] = useState('');
  const [pending, setPending] = useState<{ backup: Backup; text: string } | null>(null);
  const input = useRef<HTMLInputElement>(null);

  function download() {
    const name = backupFileName();
    const url = URL.createObjectURL(new Blob([JSON.stringify(makeBackup(localStorage), null, 1)], { type: 'application/json' }));
    const a = document.createElement('a');
    a.href = url; a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setMessage(`Saved ${name}. Keep it somewhere safe, such as your email or cloud drive.`);
  }

  async function choose(f: File | undefined) {
    if (input.current) input.current.value = ''; // choosing the same file again still works
    if (!f) return;
    if (f.size > 5_000_000) { setMessage('This file is too big to be a sprint backup.'); return; }
    const r = readBackup(await f.text());
    if (!r.ok) { setMessage(r.error); return; }
    const when = new Date(r.backup.exportedAt);
    const date = isNaN(+when) ? 'an unknown date' : when.toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' });
    setMessage('');
    setPending({
      backup: r.backup,
      text: `It has ${plural(r.summary.subjects, 'subject', 'subjects')}, ${plural(r.summary.answered, 'answered question', 'answered questions')}, saved on ${date}. It replaces the progress in this browser for those subjects.`,
    });
  }

  return (
    <section aria-labelledby="progress-h" className="mt-10 rounded-3xl border border-line bg-surface/60 p-5 sm:flex sm:flex-wrap sm:items-center sm:justify-between sm:gap-x-6">
      <div className="sm:min-w-0 sm:flex-1">
        <h2 id="progress-h" className="font-display text-lg font-bold text-text">Your progress</h2>
        <p className="mt-1 max-w-md text-sm text-muted">It is saved in this browser only. Back it up to keep it safe, or to carry on from another phone or laptop.</p>
      </div>
      <div className="mt-4 flex flex-wrap gap-3 sm:mt-0 sm:shrink-0">
        <button type="button" onClick={download} className="btn-secondary h-11 rounded-xl px-4 text-sm font-semibold">Back up progress</button>
        <label className="btn-secondary grid h-11 cursor-pointer place-items-center rounded-xl px-4 text-sm font-semibold focus-within:outline-2 focus-within:outline-accent">
          Restore from a backup
          <input ref={input} type="file" accept=".json,application/json" className="sr-only" onChange={(e) => void choose(e.target.files?.[0])} />
        </label>
      </div>
      <p role="status" className="mt-3 text-sm text-muted empty:hidden sm:basis-full">{message}</p>
      <ConfirmDialog
        open={!!pending}
        title="Restore this backup?"
        body={pending?.text ?? ''}
        confirm="Restore"
        danger
        onConfirm={() => { if (pending) { applyBackup(localStorage, pending.backup); location.reload(); } }}
        onClose={() => setPending(null)}
      />
    </section>
  );
}
