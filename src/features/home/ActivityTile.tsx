import ActivityCalendar from '../../components/ui/ActivityCalendar';
import SpotlightCard from '../../components/ui/SpotlightCard';

export default function ActivityTile({ activity, goal, today, className = '' }: { activity: Record<string, number>; goal: number; today: string; className?: string }) {
  return (
    <SpotlightCard className={className}>
      <div className="p-6">
        <h2 className="font-display text-xl font-bold">Your study calendar</h2>
        <div className="mt-2"><ActivityCalendar activity={activity} goal={goal} today={today} /></div>
      </div>
    </SpotlightCard>
  );
}
