import { motion } from 'motion/react';
import { Link } from 'react-router';
import BentoGrid from '../../components/ui/BentoGrid';
import CountUp from '../../components/ui/CountUp';
import ElectricLogo from '../../components/ui/ElectricLogo';
import { LoadingLine } from '../../components/ui/Loaders';
import Marquee from '../../components/ui/Marquee';
import RotatingText from '../../components/ui/RotatingText';
import StarBorder from '../../components/ui/StarBorder';
import Skeleton from '../../components/Skeleton';
import { useQuestionsFor, useSubjects } from '../../lib/data';
import { loadAnswers, loadSite, localDay } from '../../lib/storage';
import { dueKeys, loadReview } from '../../lib/review';
import { subjectStats } from '../../lib/stats';
import ActivityTile from './ActivityTile';
import ContinueCard from './ContinueCard';
import { continueTarget } from './continue';
import ReviseCard from './ReviseCard';
import SubjectCard from './SubjectCard';
import TodayTile from './TodayTile';

const STEPS = [
  { title: 'Practise', body: 'Pick a subject and answer one question at a time. Every answer comes with the reason behind it.' },
  { title: 'Fix what you missed', body: 'Questions you get wrong come back after 1, 3 and 7 days in Revise today, and each module shows how ready you are.' },
  { title: 'Test yourself', body: 'Take a 20-question mock that draws from every module, then watch your scores climb.' },
];

export default function Home() {
  const { status, subjects } = useSubjects();
  const qs = useQuestionsFor(subjects);
  const site = loadSite();
  const today = localDay();
  const streak = site.streak.lastDay === today || site.streak.lastDay === localDay(new Date(Date.now() - 864e5)) ? site.streak.count : 0;
  const cont = status === 'ok' ? continueTarget(subjects) : null;
  const answeredToday = site.daily.day === today ? site.daily.answered : 0;

  const all = subjects.map((s) => (qs[s.id] ? subjectStats(qs[s.id], loadAnswers(s.id)) : null)).filter((x) => x != null);
  const totalAnswered = all.reduce((n, x) => n + x.attempted, 0);
  const totalCorrect = all.reduce((n, x) => n + x.correct, 0);
  const overall = totalAnswered ? Math.round((totalCorrect / totalAnswered) * 100) : null;
  const totalQuestions = Object.values(qs).reduce((n, q) => n + q.length, 0);
  const totalModules = subjects.reduce((n, s) => n + s.modules.length, 0);
  const topics = [...new Set(subjects.flatMap((s) => s.modules))];
  // Only count due questions that still exist in the subject's file.
  const dueBySubject = subjects.filter((s) => qs[s.id]).map((s) => {
    const keys = new Set(qs[s.id].map((q) => q.key));
    return { subject: s, due: dueKeys(loadReview(s.id), loadAnswers(s.id), today).filter((k) => keys.has(k)).length };
  });

  const target = cont?.subject ?? subjects[0];
  const enc = target ? encodeURIComponent(target.id) : '';
  const practiceTo = target ? (cont?.mock ? `/s/${enc}/mock` : `/s/${enc}`) : '/';

  return (
    <>
      <section className="grid items-center gap-10 pt-8 pb-8 sm:pt-14 lg:grid-cols-[1fr_auto]">
        <div>
          <motion.h1
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.2, 0.7, 0.2, 1] }}
            className="font-display text-[clamp(2.6rem,9vw,5.5rem)] font-extrabold leading-[0.98]"
          >
            <RotatingText words={['Practise.', 'Revise.', 'Ace it.']} />
            <br />
            <span className="text-muted">one question at a time.</span>
          </motion.h1>
          <p className="mt-5 max-w-xl text-lg text-muted">
            Hundreds of exam-style MCQs for your semester subjects, every answer explained, plus 20-question mock tests.
          </p>
          {target && (
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <StarBorder className="rounded-2xl">
                <Link to={practiceTo} className="btn-primary inline-flex h-12 items-center rounded-2xl px-6 text-base">
                  {cont ? 'Continue practising' : 'Start practising'}
                </Link>
              </StarBorder>
              <Link to={`/s/${enc}/mock`} className="btn-secondary inline-flex h-12 items-center rounded-2xl px-6 text-base">Take a mock exam</Link>
            </div>
          )}
        </div>
        <div className="hidden justify-self-center lg:block">
          <ElectricLogo size={200} live />
        </div>
      </section>

      <div className="mb-8"><Marquee items={topics} /></div>

      {status === 'ok' && totalQuestions > 0 && (
        <dl className="mb-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            [totalQuestions, 'Questions'], [subjects.length, 'Subjects'], [totalModules, 'Modules'], [20, 'Questions in a mock'],
          ].map(([n, label]) => (
            <div key={label} className="rounded-2xl border border-line bg-surface/70 px-4 py-3.5 backdrop-blur-sm">
              <dd className="font-display text-3xl font-extrabold tabular-nums"><CountUp to={+n} /></dd>
              <dt className="text-sm text-muted">{label}</dt>
            </div>
          ))}
        </dl>
      )}

      <section aria-labelledby="subjects-h">
        <h2 id="subjects-h" className="sr-only">Subjects and progress</h2>
        {cont && <ContinueCard target={cont} />}
        <ReviseCard items={dueBySubject} />
        {status === 'loading' && <LoadingLine label="Loading your subjects" />}
        {status === 'error' && <p className="rounded-2xl border border-bad/40 bg-surface p-5 text-bad">Subjects couldn’t load. Check your connection and refresh the page.</p>}
        <BentoGrid className="grid gap-4 md:grid-cols-6">
          {status === 'loading' && [0, 1].map((i) => <Skeleton key={i} className="h-64 md:col-span-3" />)}
          {subjects.map((s) => (
            <div key={s.id} className="md:col-span-3">
              <SubjectCard subject={s} stats={qs[s.id] && subjectStats(qs[s.id], loadAnswers(s.id))} />
            </div>
          ))}
          {status === 'ok' && (
            <>
              <ActivityTile activity={site.activity ?? {}} goal={site.daily.goal} today={today} className="md:col-span-4" />
              <TodayTile streak={streak} answered={answeredToday} goal={site.daily.goal} totalAnswered={totalAnswered} accuracy={overall} className="md:col-span-2" />
            </>
          )}
        </BentoGrid>
      </section>

      <section aria-labelledby="how-h" className="mt-16">
        <h2 id="how-h" className="font-display text-3xl font-extrabold">How it works</h2>
        <ol className="mt-6 grid gap-4 md:grid-cols-3">
          {STEPS.map((s, i) => (
            <li key={s.title} className="rounded-3xl border border-line bg-surface/70 p-6 backdrop-blur-sm">
              <span aria-hidden="true" className="grid h-9 w-9 place-items-center rounded-xl bg-accent font-display font-bold text-accent-ink">{i + 1}</span>
              <h3 className="mt-4 font-display text-xl font-bold">{s.title}</h3>
              <p className="mt-1.5 text-muted">{s.body}</p>
            </li>
          ))}
        </ol>
      </section>
    </>
  );
}
