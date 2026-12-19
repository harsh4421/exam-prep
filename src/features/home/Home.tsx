import { motion } from 'motion/react';
import RotatingText from '../../components/ui/RotatingText';
import Skeleton from '../../components/Skeleton';
import { useQuestionsFor, useSubjects } from '../../lib/data';
import { loadAnswers, loadSite, localDay } from '../../lib/storage';
import { subjectStats } from '../../lib/stats';
import SubjectCard from './SubjectCard';
import StudyStatus from './StudyStatus';
import ContinueCard from './ContinueCard';
import { continueTarget } from './continue';

export default function Home() {
  const { status, subjects } = useSubjects();
  const qs = useQuestionsFor(subjects);
  const site = loadSite();
  const today = localDay();
  const streak = site.streak.lastDay === today || site.streak.lastDay === localDay(new Date(Date.now() - 864e5)) ? site.streak.count : 0;
  const cont = status === 'ok' ? continueTarget(subjects) : null;
  const answeredToday = site.daily.day === today ? site.daily.answered : 0;

  return (
    <>
      <section className="pt-8 pb-10 sm:pt-16 sm:pb-14">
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
        <StudyStatus streak={streak} answered={answeredToday} goal={site.daily.goal} />
      </section>

      <section aria-labelledby="subjects-h">
        <h2 id="subjects-h" className="sr-only">Subjects</h2>
        {cont && <ContinueCard target={cont} />}
        {status === 'error' && <p className="rounded-2xl border border-bad/40 bg-surface p-5 text-bad">Subjects couldn’t load. Check your connection and refresh the page.</p>}
        <div className="grid gap-5 sm:grid-cols-2">
          {status === 'loading' && [0, 1].map((i) => <Skeleton key={i} className="h-64" />)}
          {subjects.map((s) => (
            <SubjectCard key={s.id} subject={s} stats={qs[s.id] && subjectStats(qs[s.id], loadAnswers(s.id))} />
          ))}
        </div>
      </section>

      <p className="mt-12 text-center text-sm text-muted">Your progress is saved on this device only.</p>
    </>
  );
}
