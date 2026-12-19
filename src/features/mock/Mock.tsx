import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import Skeleton from '../../components/Skeleton';
import Swipe from '../../components/Swipe';
import { useSubject, type Subject } from '../../lib/data';
import type { Q } from '../../lib/quiz';
import { saveV2 } from '../../lib/storage';
import NotFound from '../NotFound';
import ConfirmDialog from '../subject/ConfirmDialog';
import QuestionCard from '../subject/QuestionCard';
import History from './History';
import { fmtTime, unanswered } from './mockLogic';
import Palette from './Palette';
import Result from './Result';
import { useMock } from './useMock';

export default function Mock() {
  const { id = '' } = useParams();
  const { status, subject, questions } = useSubject(id);
  if (status === 'loading') return <div className="grid gap-5 pt-6"><Skeleton className="h-24" /><Skeleton className="h-96" /></div>;
  if (status === 'notfound') return <NotFound message={`There is no subject called “${id}”.`} />;
  if (status === 'error' || !subject) return <NotFound message="The questions couldn’t load. Check your connection and refresh the page." />;
  return <MockView key={subject.id} subject={subject} questions={questions} />;
}

function MockView({ subject, questions }: { subject: Subject; questions: Q[] }) {
  const m = useMock(subject, questions);
  const nav = useNavigate();
  const [mod, setMod] = useState(0);
  const [confirm, setConfirm] = useState(false);
  const [sheet, setSheet] = useState(false);
  const sid = encodeURIComponent(subject.id);

  useEffect(() => { document.title = `Mock exam · ${subject.name} · Exam Prep`; }, [subject.name]);
  useEffect(() => { window.scrollTo({ top: 0 }); }, [m.result]);

  const back = (
    <Link to={`/s/${sid}`} className="inline-flex h-11 items-center gap-1 text-sm text-muted hover:text-text">
      <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2"><path d="M15 6l-6 6 6 6" /></svg>
      {subject.name}
    </Link>
  );

  if (m.result) {
    return (
      <div className="pt-2">
        {back}
        <Result
          record={m.result.record} state={m.result.state} byKey={m.byKey} modules={subject.modules}
          onMistakes={() => { saveV2(subject.id, { lastMode: 'mistakes' }); nav(`/s/${sid}`); }}
          onNew={m.clearResult}
        />
      </div>
    );
  }

  if (!m.state) {
    const pool = mod ? questions.filter((q) => q.m === mod).length : questions.length;
    return (
      <div className="pt-2">
        {back}
        <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <section className="rounded-3xl border border-line bg-surface/85 p-6 sm:p-8">
            <h1 className="font-display text-3xl font-extrabold sm:text-4xl">Mock exam</h1>
            <p className="mt-3 text-muted">
              {Math.min(20, pool)} questions {mod ? `from module ${mod}` : 'spread across every module'}, mixed levels, like the real paper.
              {subject.mockMinutes ? ` You have ${subject.mockMinutes} minutes; it submits itself when time runs out.` : ' The timer counts up so you can see your pace.'}
              {' '}Answers are revealed when you submit.
            </p>
            <label className="mt-6 flex flex-col gap-1.5 text-sm">
              <span className="text-muted">Questions from</span>
              <select value={mod} onChange={(e) => setMod(+e.target.value)} className="h-12 rounded-xl border border-line bg-surface-2 px-3 text-text">
                <option value={0}>All modules</option>
                {subject.modules.map((n, i) => <option key={i} value={i + 1}>{i + 1}. {n}</option>)}
              </select>
            </label>
            <button type="button" onClick={() => m.start(mod)} disabled={!pool} className="mt-6 h-14 w-full rounded-2xl bg-accent text-lg font-semibold text-accent-ink disabled:opacity-40">Start mock exam</button>
          </section>
          {m.history.length ? <History mocks={m.history} /> : (
            <section className="rounded-3xl border border-dashed border-line p-6 text-muted sm:p-8">
              <h2 className="font-display text-lg font-bold text-text">Your scores will show here</h2>
              <p className="mt-2">Each mock you finish is added to a chart, so you can see yourself improve before the exam.</p>
            </section>
          )}
        </div>
      </div>
    );
  }

  const s = m.state;
  const q = m.byKey[s.ids[s.pos]];
  const answered = s.ids.length - unanswered(s);
  const flagged = s.flags.includes(q.key);
  const timer = m.left != null ? fmtTime(m.left) : fmtTime(Math.max(0, Math.floor((m.now - s.start) / 1000)));
  const low = m.left != null && m.left <= 60;
  const missing = unanswered(s);

  return (
    <div className="pt-2">
      <div className="flex items-center justify-between gap-3">
        {back}
        <button type="button" onClick={m.abandon} className="h-11 px-2 text-sm text-muted underline decoration-line underline-offset-4 hover:text-bad">Quit mock</button>
      </div>
      <div className="sticky top-0 z-10 -mx-4 mb-4 flex items-center gap-3 bg-bg/85 px-4 py-3 backdrop-blur-md sm:mx-0 sm:rounded-2xl sm:border sm:border-line sm:bg-surface/80">
        <span role="timer" aria-label={m.left != null ? 'Time left' : 'Time taken'} className={`rounded-xl px-3 py-2 font-display text-lg font-bold tabular-nums ${low ? 'bg-bad/15 text-bad' : 'bg-surface-2'}`}>
          {timer}
        </span>
        <span className="text-sm text-muted"><span className="font-semibold text-text tabular-nums">{answered}/{s.ids.length}</span> answered</span>
        <button type="button" onClick={() => (missing || s.flags.length ? setConfirm(true) : m.submit())} className="ml-auto h-11 rounded-xl bg-accent px-4 font-semibold text-accent-ink">Submit</button>
      </div>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_18rem]">
        <div className="grid content-start gap-4">
          <Swipe onNext={() => m.go(s.pos + 1)} onPrev={() => m.go(s.pos - 1)}>
          <QuestionCard
            q={q} n={s.pos + 1} total={s.ids.length} picked={s.ans[q.key]} reveal={false}
            onPick={(i) => { m.answer(i); }}
            subjectName={subject.name} moduleName={subject.modules[q.m - 1] ?? ''}
          />
          </Swipe>
          <div className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-bg/85 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-md md:static md:border-0 md:bg-transparent md:p-0 md:backdrop-blur-none">
            <div className="mx-auto flex max-w-6xl gap-2">
              <button type="button" onClick={() => m.go(s.pos - 1)} disabled={s.pos === 0} aria-label="Previous question" className="h-12 w-12 shrink-0 rounded-xl border border-line bg-surface font-semibold disabled:opacity-40 md:w-auto md:px-5">
                <span className="md:hidden">‹</span><span className="hidden md:inline">Previous</span>
              </button>
              <button type="button" onClick={m.toggleFlag} aria-pressed={flagged} className={`h-12 flex-1 rounded-xl border px-3 text-sm font-semibold md:flex-none ${flagged ? 'border-hl/60 bg-hl/15 text-hl' : 'border-line bg-surface'}`}>
                {flagged ? 'Flagged' : 'Flag for review'}
              </button>
              <button type="button" onClick={() => setSheet(true)} className="h-12 flex-1 rounded-xl border border-line bg-surface px-3 text-sm font-semibold lg:hidden">All questions</button>
              <button type="button" onClick={() => m.go(s.pos + 1)} disabled={s.pos >= s.ids.length - 1} className="h-12 flex-1 rounded-xl bg-accent px-4 font-semibold text-accent-ink disabled:opacity-40 md:ml-auto md:flex-none md:px-6">Next</button>
            </div>
          </div>
        </div>
        <aside className="hidden content-start lg:grid">
          <section className="rounded-3xl border border-line bg-surface/85 p-5">
            <h2 className="mb-4 font-display text-lg font-bold">All questions</h2>
            <Palette state={s} onGo={m.go} />
          </section>
        </aside>
      </div>

      <AnimatePresence>
        {sheet && (
          <motion.div className="fixed inset-0 z-40 lg:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <button type="button" aria-label="Close" className="absolute inset-0 bg-black/60" onClick={() => setSheet(false)} />
            <motion.div
              role="dialog" aria-modal="true" aria-label="All questions"
              className="absolute inset-x-0 bottom-0 rounded-t-3xl border-t border-line bg-surface p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))]"
              initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} transition={{ type: 'spring', stiffness: 380, damping: 36 }}
            >
              <div className="mx-auto mb-4 h-1.5 w-10 rounded-full bg-line" />
              <h2 className="mb-4 font-display text-lg font-bold">All questions</h2>
              <Palette state={s} onGo={(i) => { m.go(i); setSheet(false); }} />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <ConfirmDialog
        open={confirm}
        title="Submit your mock exam?"
        body={[
          missing ? `${missing} question${missing === 1 ? ' is' : 's are'} not answered.` : '',
          s.flags.length ? `${s.flags.length} ${s.flags.length === 1 ? 'is' : 'are'} flagged for review.` : '',
          'Unanswered questions count as wrong.',
        ].filter(Boolean).join(' ')}
        confirm="Submit exam"
        onConfirm={m.submit}
        onClose={() => setConfirm(false)}
      />
    </div>
  );
}
