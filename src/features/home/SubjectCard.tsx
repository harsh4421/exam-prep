import { Link } from 'react-router';
import SpotlightCard from '../../components/ui/SpotlightCard';
import StarBorder from '../../components/ui/StarBorder';
import CometDial from '../../components/ui/CometDial';
import type { Subject } from '../../lib/data';
import type { Stats } from '../../lib/stats';

export default function SubjectCard({ subject, stats }: { subject: Subject; stats?: Stats }) {
  const pct = stats && stats.total ? stats.attempted / stats.total : 0;
  return (
    <SpotlightCard className="h-full">
      <Link to={`/s/${encodeURIComponent(subject.id)}`} className="flex h-full flex-col gap-5 p-6 focus-visible:rounded-3xl">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            {subject.note && <p className="text-sm text-muted">{subject.note}</p>}
            <h2 className="mt-1 font-display text-2xl font-bold">{subject.name}</h2>
          </div>
          <CometDial value={pct} size={84} label={`${Math.round(pct * 100)}% of questions attempted`}>
            <span className="text-sm tabular-nums">{Math.round(pct * 100)}%</span>
          </CometDial>
        </div>
        <dl className="mt-auto grid grid-cols-3 gap-3 text-sm">
          <div>
            <dt className="text-muted">Questions</dt>
            <dd className="font-display text-lg font-semibold tabular-nums">{stats ? stats.total : '—'}</dd>
          </div>
          <div>
            <dt className="text-muted">Modules</dt>
            <dd className="font-display text-lg font-semibold tabular-nums">{subject.modules.length}</dd>
          </div>
          <div>
            <dt className="text-muted">Accuracy</dt>
            <dd className="font-display text-lg font-semibold tabular-nums">{stats?.accuracy != null ? `${stats.accuracy}%` : '—'}</dd>
          </div>
        </dl>
        <StarBorder className="w-full rounded-xl">
          <span className="inline-flex h-12 w-full items-center justify-center rounded-xl bg-accent font-semibold text-accent-ink">
            {stats?.attempted ? 'Keep practising' : 'Start practising'}
          </span>
        </StarBorder>
      </Link>
    </SpotlightCard>
  );
}
