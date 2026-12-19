// Heatmap of the days you practised. Inspired by Componentry's "Github Calendar"; written from scratch for this site.
import { useMemo } from 'react';
import { buildCalendar } from '../../lib/calendar';

const WEEKS = 20;

export default function ActivityCalendar({ activity, goal, today }: { activity: Record<string, number>; goal: number; today: string }) {
  const weeks = useMemo(() => buildCalendar(activity, today, goal, WEEKS), [activity, today, goal]);
  const cells = weeks.flat().filter((c) => !c.future);
  const total = cells.reduce((n, c) => n + c.count, 0);
  const days = cells.filter((c) => c.count > 0).length;
  return (
    <div>
      <p className="text-sm text-muted">
        {total ? <><span className="font-semibold text-text tabular-nums">{total} answers</span> over <span className="tabular-nums">{days} {days === 1 ? 'day' : 'days'}</span> in the last {WEEKS} weeks</> : 'Answer a question to light up today.'}
      </p>
      <div role="img" aria-label={`Study activity for the last ${WEEKS} weeks: ${total} answers on ${days} days`} className="cal mt-3 grid grid-flow-col grid-rows-7 gap-[3px]" style={{ gridAutoColumns: '1fr' }}>
        {weeks.flatMap((w, wi) => w.map((c) => (
          <span
            key={c.day}
            data-day={c.day}
            data-l={c.level}
            data-today={c.day === today ? 'true' : undefined}
            data-future={c.future ? 'true' : undefined}
            title={c.future ? undefined : `${c.day}: ${c.count} answer${c.count === 1 ? '' : 's'}`}
            className="cal-cell aspect-square rounded-[4px]"
            style={{ '--c': wi } as React.CSSProperties}
          />
        )))}
      </div>
      <div className="mt-3 flex items-center justify-end gap-1.5 text-xs text-muted" aria-hidden="true">
        Less
        {[0, 1, 2, 3, 4].map((l) => <span key={l} data-l={l} className="cal-cell h-3 w-3 rounded-[3px]" />)}
        More
      </div>
    </div>
  );
}
