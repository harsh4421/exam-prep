import { AnimatePresence, motion } from 'motion/react';
import type { Q } from '../../lib/quiz';
import OptionButton, { type OptionState } from './OptionButton';

export const LEVEL = { 1: 'Easy', 2: 'Medium', 3: 'Tough' } as const;
const LEVEL_DOT = { 1: 'bg-ok', 2: 'bg-hl', 3: 'bg-bad' } as const;

export function optionState(i: number, q: Q, picked: number | undefined, reveal: boolean): OptionState {
  if (!reveal) return picked === i ? 'picked' : 'idle';
  if (i === q.a) return 'right';
  if (i === picked) return 'wrong';
  return 'dim';
}

export function reportHref(base: string | undefined, subject: string, q: Q, picked: number | undefined) {
  if (!base) return undefined;
  const title = `Question issue (${subject}): ${q.q.slice(0, 70)}`;
  const body = [
    `Subject: ${subject}`,
    `Question: ${q.q}`,
    `Options: ${q.o.map((o, i) => `${'ABCD'[i]}) ${o}`).join(' | ')}`,
    `Answer shown as correct: ${q.o[q.a]}`,
    picked !== undefined ? `My answer: ${q.o[picked]}` : '',
    `Question id: ${q.key}`,
    '',
    'What is wrong:',
  ].filter((l, i, a) => l !== '' || i === a.length - 2).join('\n');
  return `${base}?title=${encodeURIComponent(title)}&body=${encodeURIComponent(body)}`;
}

export default function QuestionCard({ q, n, total, picked, reveal, onPick, bookmarked, onBookmark, reportUrl, subjectName, moduleName }: {
  q: Q; n: number; total: number; picked?: number; reveal: boolean; onPick: (i: number) => void;
  bookmarked?: boolean; onBookmark?: () => void; reportUrl?: string; subjectName: string; moduleName: string;
}) {
  const report = reportHref(reportUrl, subjectName, q, picked);
  return (
    <motion.article
      id="question"
      key={q.key}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, ease: 'easeOut' }}
      className="scroll-mt-3 rounded-3xl border border-line bg-surface/85 p-4 backdrop-blur-sm sm:p-7"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted">
          <span className="font-semibold text-text tabular-nums">Question {n} of {total}</span>
          <span className="inline-flex items-center gap-1.5"><span className={`h-2 w-2 rounded-full ${LEVEL_DOT[q.d]}`} />{LEVEL[q.d]}</span>
          <span className="truncate">Module {q.m}: {moduleName}</span>
        </div>
        {onBookmark && (
          <button
            type="button"
            onClick={onBookmark}
            aria-pressed={bookmarked}
            aria-label={bookmarked ? 'Remove bookmark' : 'Bookmark this question'}
            className={`-mt-2 -mr-2 grid h-11 w-11 shrink-0 place-items-center rounded-xl transition-colors ${bookmarked ? 'text-hl' : 'text-muted hover:text-text'}`}
          >
            <motion.svg viewBox="0 0 24 24" width="22" height="22" fill={bookmarked ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" strokeLinejoin="round"
              animate={bookmarked ? { scale: [1, 1.3, 1] } : { scale: 1 }} transition={{ duration: 0.3 }}>
              <path d="M12 3.5l2.6 5.3 5.8.8-4.2 4.1 1 5.8L12 16.8l-5.2 2.7 1-5.8L3.6 9.6l5.8-.8z" />
            </motion.svg>
          </button>
        )}
      </div>
      <div className="mt-3 h-1 overflow-hidden rounded-full bg-line" aria-hidden="true">
        <motion.div className="h-full rounded-full bg-accent" initial={false} animate={{ width: `${(n / total) * 100}%` }} transition={{ duration: 0.4 }} />
      </div>
      <h2 className="mt-4 font-sans text-lg leading-snug font-semibold tracking-normal sm:text-xl">{q.q}</h2>
      <div className="mt-4 grid gap-2.5" role="group" aria-label="Answer options">
        {q.o.map((t, i) => (
          <OptionButton key={i} letter={'ABCD'[i]} text={t} state={optionState(i, q, picked, reveal)} disabled={reveal} onClick={() => onPick(i)} />
        ))}
      </div>
      <AnimatePresence initial={false}>
        {reveal && picked !== undefined && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3, ease: [0.2, 0.7, 0.2, 1] }}
            className="overflow-hidden"
          >
            <div className={`mt-5 rounded-2xl border-l-4 bg-surface-2/70 p-4 ${picked === q.a ? 'border-ok' : 'border-bad'}`}>
              <p className="font-semibold">{picked === q.a ? 'Correct.' : `Not quite. The answer is ${'ABCD'[q.a]}.`}</p>
              {q.e && <p className="mt-1 text-muted">{q.e}</p>}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      {/* Read aloud by screen readers: the region is on the page before an answer is picked, so the change is announced. */}
      <p aria-live="polite" className="sr-only">
        {reveal && picked !== undefined ? `${picked === q.a ? 'Correct.' : `Not quite. The answer is ${'ABCD'[q.a]}: ${q.o[q.a]}.`} ${q.e ?? ''}` : ''}
      </p>
      {report && (
        <p className="mt-4 text-right text-sm">
          <a href={report} target="_blank" rel="noopener noreferrer" className="text-muted underline decoration-line underline-offset-4 hover:text-text">Report a mistake</a>
        </p>
      )}
    </motion.article>
  );
}
