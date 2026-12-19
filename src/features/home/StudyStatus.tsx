import ProgressRing from './ProgressRing';

export default function StudyStatus({ streak, answered, goal }: { streak: number; answered: number; goal: number }) {
  const done = answered >= goal;
  return (
    <div className="mt-8 flex flex-wrap items-center gap-3">
      <div className="flex h-14 items-center gap-3 rounded-2xl border border-line bg-surface/70 pr-5 pl-2 backdrop-blur">
        <ProgressRing value={answered / goal} size={40} stroke={4} color={done ? 'var(--ok)' : 'var(--accent)'} label={`${answered} of ${goal} questions today`} />
        <p className="text-sm leading-tight">
          <span className="font-semibold tabular-nums">{Math.min(answered, goal)} / {goal}</span> today
          <span className="block text-muted">{done ? 'Daily goal done' : 'Daily goal'}</span>
        </p>
      </div>
      <div className="flex h-14 items-center gap-3 rounded-2xl border border-line bg-surface/70 px-4 backdrop-blur">
        <span aria-hidden="true" className="text-2xl">{streak ? '🔥' : '🌱'}</span>
        <p className="text-sm leading-tight">
          <span className="font-semibold tabular-nums">{streak} day{streak === 1 ? '' : 's'}</span>
          <span className="block text-muted">{streak ? 'Study streak' : 'Answer one to start a streak'}</span>
        </p>
      </div>
    </div>
  );
}
