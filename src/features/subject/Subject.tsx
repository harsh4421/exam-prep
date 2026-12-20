import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { usePageTitle } from '../../lib/usePageTitle';
import { Link, useParams, useSearchParams } from 'react-router';
import CountUp from '../../components/ui/CountUp';
import Swipe from '../../components/Swipe';
import { KeyHints } from '../../components/ui/GlassKey';
import Skeleton from '../../components/Skeleton';
import { LoadingLine } from '../../components/ui/Loaders';
import { useSite, useSubject } from '../../lib/data';
import { shuffle, type Q } from '../../lib/quiz';
import { loadAnswers, loadV2, recordActivity, resetSubject, saveAnswer, saveSite, saveV2, toggleBookmark, type Answers } from '../../lib/storage';
import { dueKeys, loadReview, recordReview } from '../../lib/review';
import { subjectStats } from '../../lib/stats';
import NotFound from '../NotFound';
import ConfirmDialog from './ConfirmDialog';
import Filters from './Filters';
import ModuleProgress from './ModuleProgress';
import { practiceList, weakModules, type Mode } from './practice';
import QuestionCard from './QuestionCard';
import TipsCard from './TipsCard';
import WeakSpots from './WeakSpots';

const TABS: { id: Mode | 'mock'; label: string }[] = [
  { id: 'practice', label: 'Practice' },
  { id: 'revise', label: 'Revise today' },
  { id: 'mock', label: 'Mock exam' },
  { id: 'mistakes', label: 'My mistakes' },
  { id: 'bookmarks', label: 'Bookmarks' },
  { id: 'weak', label: 'Weak spots' },
];

const EMPTY: Record<Mode, [string, string]> = {
  practice: ['No questions match', 'Try another module or level.'],
  revise: ['Nothing to revise today', 'A question you get wrong comes back here after 1 day, then 3, then 7. Get it right each time and it counts as learned.'],
  mistakes: ['No mistakes here yet', 'Questions you answer wrong show up here so you can retry them.'],
  bookmarks: ['No bookmarks yet', 'Tap the star on any question to save it here for quick revision.'],
  weak: ['All caught up', 'There are no questions left in this module.'],
};

export default function Subject() {
  const { id = '' } = useParams();
  const { status, subject, questions } = useSubject(id);
  if (status === 'loading') return <SubjectSkeleton />;
  if (status === 'notfound') return <NotFound message={`There is no subject called “${id}”.`} />;
  if (status === 'error' || !subject) return <NotFound message="The questions couldn’t load. Check your connection and refresh the page." />;
  return <SubjectView key={subject.id} subject={subject} questions={questions} />;
}

function SubjectSkeleton() {
  return (
    <div className="grid gap-5 pt-6">
      <LoadingLine label="Loading questions" />
      <Skeleton className="h-24" />
      <Skeleton className="h-12" />
      <Skeleton className="h-96" />
    </div>
  );
}

type View = { mode: Mode; mod: number; diff: number; order?: string[]; snapshot: Answers; bookmarks: string[]; due: string[] };
const MODES = ['practice', 'revise', 'mistakes', 'bookmarks', 'weak'] as const;

function SubjectView({ subject, questions }: { subject: NonNullable<ReturnType<typeof useSubject>['subject']>; questions: Q[] }) {
  const { reportUrl } = useSite();
  const byKey = useMemo(() => Object.fromEntries(questions.map((q) => [q.key, q])), [questions]);
  const [answers, setAnswers] = useState<Answers>(() => loadAnswers(subject.id));
  const [bookmarks, setBookmarks] = useState<string[]>(() => loadV2(subject.id).bookmarks);
  const [params] = useSearchParams();
  const [review, setReview] = useState(() => loadReview(subject.id));
  // A link like #/s/sepm?mode=revise opens that mode; otherwise the last one used.
  const initialMode = MODES.find((m) => m === params.get('mode')) ?? MODES.find((m) => m === loadV2(subject.id).lastMode) ?? 'practice';
  // The list is computed from a snapshot taken when the view changes, so answering a question
  // (for example getting a mistake right) doesn't make it vanish mid-session.
  const [view, setView] = useState<View>(() => ({ mode: initialMode, mod: 0, diff: 0, snapshot: answers, bookmarks, due: dueKeys(review, answers) }));
  const [pos, setPos] = useState(0);
  // On phones the mode tabs scroll sideways: keep the chosen one in view.
  const tabsRef = useRef<HTMLElement>(null);
  useEffect(() => {
    const nav = tabsRef.current, tab = nav?.querySelector<HTMLElement>('[aria-current]');
    if (!nav || !tab) return;
    const left = tab.getBoundingClientRect().left - nav.getBoundingClientRect().left + nav.scrollLeft;
    nav.scrollLeft = Math.max(0, left - (nav.clientWidth - tab.offsetWidth) / 2);
  }, [view.mode]);
  const [picked, setPicked] = useState<Record<string, number>>({});
  const [confirmReset, setConfirmReset] = useState(false);

  const list = useMemo(
    () => practiceList(questions, view.snapshot, { mode: view.mode, mod: view.mod, diff: view.diff, order: view.order, bookmarks: view.bookmarks, due: view.due }),
    [questions, view],
  );
  const weak = useMemo(() => weakModules(questions, answers), [questions, answers]);
  const stats = subjectStats(questions, answers);
  const known = useMemo(() => new Set(questions.map((x) => x.key)), [questions]);
  const dueNow = useMemo(() => dueKeys(review, answers).filter((k) => known.has(k)).length, [review, answers, known]);
  const showWeakOverview = view.mode === 'weak' && !view.mod;
  const at = Math.max(0, Math.min(pos, list.length - 1));
  const q = list.length && !showWeakOverview ? byKey[list[at]] : undefined;

  usePageTitle(`${subject.name} · sprint`);

  const change = useCallback((patch: Partial<View>) => {
    setView((v) => {
      const snapshot = loadAnswers(subject.id);
      const next = { ...v, ...patch, snapshot, bookmarks: loadV2(subject.id).bookmarks, due: dueKeys(loadReview(subject.id), snapshot) };
      if (patch.mode) saveV2(subject.id, { lastMode: patch.mode });
      return next;
    });
    setPos(0);
    setPicked({});
  }, [subject.id]);

  const pick = useCallback((i: number) => {
    if (!q || picked[q.key] !== undefined) return;
    const right = i === q.a;
    setPicked((p) => ({ ...p, [q.key]: i }));
    setReview(recordReview(subject.id, q.key, right, loadAnswers(subject.id)[q.key]));
    saveAnswer(subject.id, q.key, right);
    recordActivity();
    saveSite({ lastSubject: subject.id });
    setAnswers(loadAnswers(subject.id));
  }, [q, picked, subject.id]);

  const go = useCallback((d: number) => {
    setPos((p) => Math.max(0, Math.min(list.length - 1, p + d)));
    if (window.innerWidth < 768) document.getElementById('question')?.scrollIntoView({ block: 'start', behavior: 'smooth' });
  }, [list.length]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.metaKey || e.ctrlKey || e.altKey || (e.target instanceof Element && e.target.closest('input,select,textarea,dialog,[role=listbox],[role=radio]'))) return;
      const k = e.key.toLowerCase();
      const i = 'abcd'.indexOf(k) >= 0 ? 'abcd'.indexOf(k) : '1234'.indexOf(k);
      if (i >= 0 && k.length === 1) { pick(i); e.preventDefault(); }
      else if (e.key === 'ArrowRight') go(1);
      else if (e.key === 'ArrowLeft') go(-1);
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [pick, go]);

  const navBtn = 'h-12 flex-1 rounded-xl font-semibold transition-opacity disabled:opacity-40 md:flex-none md:px-6';

  return (
    <div className="pt-2">
      <Link to="/" className="inline-flex h-11 items-center gap-1 text-sm text-muted hover:text-text">
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2"><path d="M15 6l-6 6 6 6" /></svg>
        All subjects
      </Link>
      <header className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          {subject.note && <p className="text-sm text-muted">{subject.note}</p>}
          <h1 className="mt-0.5 font-display text-2xl font-extrabold sm:text-4xl">{subject.name}</h1>
        </div>
        <dl className="flex gap-6 text-sm">
          <div><dt className="text-muted">Attempted</dt><dd className="font-display text-xl font-bold sm:text-2xl"><CountUp to={stats.attempted} /></dd></div>
          <div><dt className="text-muted">Accuracy</dt><dd className="font-display text-xl font-bold sm:text-2xl">{stats.accuracy == null ? '—' : <CountUp to={stats.accuracy} suffix="%" />}</dd></div>
          <div><dt className="text-muted">Questions</dt><dd className="font-display text-xl font-bold tabular-nums sm:text-2xl">{stats.total}</dd></div>
        </dl>
      </header>

      <nav ref={tabsRef} aria-label="Modes" className="-mx-4 mt-4 overflow-x-auto px-4 [scrollbar-width:none] [mask-image:linear-gradient(to_right,#000_calc(100%-2.5rem),transparent)] sm:[mask-image:none]">
        <div className="flex w-max gap-1 rounded-2xl border border-line bg-surface/70 p-1 backdrop-blur-sm">
          {TABS.map((t) => {
            const on = t.id === view.mode;
            const cls = `relative inline-flex h-10 items-center rounded-xl px-4 text-sm font-semibold whitespace-nowrap transition-colors ${on ? 'bg-accent text-accent-ink' : 'text-muted hover:text-text'}`;
            const n = t.id === 'bookmarks' ? bookmarks.length : t.id === 'revise' ? dueNow : 0;
            const badge = n ? <span className="ml-1.5 tabular-nums opacity-70">{n}</span> : null;
            return t.id === 'mock'
              ? <Link key={t.id} to={`/s/${encodeURIComponent(subject.id)}/mock`} className={cls}>{t.label}</Link>
              : <button key={t.id} type="button" aria-current={on || undefined} onClick={() => change({ mode: t.id as Mode, mod: t.id === 'weak' ? 0 : view.mod })} className={cls}>{t.label}{badge}</button>;
          })}
        </div>
      </nav>

      <div className="mt-4 grid gap-5 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="grid min-w-0 content-start gap-4">
          {!showWeakOverview && (
            <div className="flex items-start gap-2">
              <div className="min-w-0 flex-1">
                <Filters modules={subject.modules} mod={view.mod} diff={view.diff} onMod={(mod) => change({ mod })} onDiff={(diff) => change({ diff })} />
              </div>
              {view.mode === 'practice' && (
                <button type="button" aria-label="Shuffle questions" title="Shuffle questions" onClick={() => change({ order: shuffle(questions.map((x) => x.key), Math.random) })} className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl border border-line bg-surface/70 text-muted hover:text-text md:h-[4.25rem] md:w-auto md:px-5 md:text-sm md:font-semibold">
                  <svg className="md:hidden" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 3h5v5M4 20L21 3M21 16v5h-5M15 15l6 6M4 4l5 5" /></svg>
                  <span className="hidden md:inline">Shuffle</span>
                </button>
              )}
              {view.mode === 'weak' && (
                <button type="button" onClick={() => change({ mod: 0 })} className="h-12 shrink-0 rounded-2xl border border-line bg-surface/70 px-4 text-sm font-semibold md:h-[4.25rem]">All weak spots</button>
              )}
            </div>
          )}

          {showWeakOverview ? (
            <WeakSpots weak={weak} modules={subject.modules} onPick={(m) => change({ mod: m })} />
          ) : q ? (
            <>
              <Swipe onNext={() => go(1)} onPrev={() => go(-1)}>
              <QuestionCard
                q={q} n={at + 1} total={list.length}
                picked={picked[q.key]} reveal={picked[q.key] !== undefined} onPick={pick}
                bookmarked={bookmarks.includes(q.key)}
                onBookmark={() => setBookmarks(toggleBookmark(subject.id, q.key))}
                reportUrl={reportUrl} subjectName={subject.name} moduleName={subject.modules[q.m - 1] ?? ''}
              />
              </Swipe>
              <div className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-bg/85 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-md md:static md:border-0 md:bg-transparent md:p-0 md:backdrop-blur-none">
                <div className="mx-auto flex max-w-6xl gap-3 md:justify-between">
                  <button type="button" onClick={() => go(-1)} disabled={at === 0} className={`${navBtn} border border-line bg-surface`}>Previous</button>
                  <button type="button" onClick={() => go(1)} disabled={at >= list.length - 1} className={`${navBtn} bg-accent text-accent-ink`}>Next question</button>
                </div>
              </div>
              <KeyHints items={[{ keys: ['A', '–', 'D'], label: 'or 1–4 to answer' }, { keys: ['←', '→'], label: 'to move' }]} />
            </>
          ) : (
            <div className="rounded-3xl border border-line bg-surface/85 p-7">
              <h2 className="font-display text-2xl font-bold">{EMPTY[view.mode][0]}</h2>
              <p className="mt-2 text-muted">{EMPTY[view.mode][1]}</p>
            </div>
          )}
        </div>

        <aside className="grid content-start gap-5">
          <ModuleProgress modules={subject.modules} qs={questions} answers={answers} review={review} />
          {subject.tips && <TipsCard tips={subject.tips} />}
          <button type="button" onClick={() => setConfirmReset(true)} className="h-11 rounded-xl text-sm text-muted underline decoration-line underline-offset-4 hover:text-bad">Reset my progress for this subject</button>
        </aside>
      </div>

      <ConfirmDialog
        open={confirmReset}
        title="Reset this subject?"
        body={`This clears your answers, bookmarks and mock history for ${subject.name} on this device. Your study streak stays. This can’t be undone.`}
        confirm="Reset progress"
        danger
        onConfirm={() => {
          resetSubject(subject.id);
          setAnswers({});
          setBookmarks([]);
          setReview({});
          change({});
        }}
        onClose={() => setConfirmReset(false)}
      />
    </div>
  );
}
