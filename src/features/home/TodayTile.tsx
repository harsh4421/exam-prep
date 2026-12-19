import SpotlightCard from '../../components/ui/SpotlightCard';
import ProgressRing from './ProgressRing';

export default function TodayTile({ streak, answered, goal, totalAnswered, accuracy, className = '' }: {
  streak: number; answered: number; goal: number; totalAnswered: number; accuracy: number | null; className?: string;
}) {
  const done = answered >= goal;
  return (
    <SpotlightCard className={className}>
      <div className="flex h-full flex-col justify-between gap-5 p-6">
        <div className="flex items-center gap-4">
          <ProgressRing value={answered / goal} size={84} stroke={8} color={done ? 'var(--ok)' : 'var(--accent)'} label={`${answered} of ${goal} questions today`}>
            <span className="text-base tabular-nums">{Math.min(answered, goal)}</span>
          </ProgressRing>
          <div>
            <p className="font-display text-xl font-bold">{done ? 'Goal done' : `${goal - answered} to go`}</p>
            <p className="text-sm text-muted">Daily goal: {goal} questions</p>
          </div>
        </div>
        <dl className="grid grid-cols-2 gap-3 text-sm">
          <div className="rounded-2xl bg-surface-2/60 p-3">
            <dt className="text-muted">Answered</dt>
            <dd className="font-display text-xl font-bold tabular-nums">{totalAnswered}</dd>
          </div>
          <div className="rounded-2xl bg-surface-2/60 p-3">
            <dt className="text-muted">Accuracy</dt>
            <dd className="font-display text-xl font-bold tabular-nums">{accuracy == null ? '—' : `${accuracy}%`}</dd>
          </div>
        </dl>
        <div className="flex items-center gap-3 rounded-2xl bg-surface-2/60 p-3">
          <span aria-hidden="true" className="text-3xl">{streak ? '🔥' : '🌱'}</span>
          <p className="leading-tight">
            <span className="font-display text-xl font-bold tabular-nums">{streak} day{streak === 1 ? '' : 's'}</span>
            <span className="block text-sm text-muted">{streak ? 'Study streak. Keep it going.' : 'Answer one to start a streak'}</span>
          </p>
        </div>
      </div>
    </SpotlightCard>
  );
}
