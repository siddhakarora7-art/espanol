import { useJourney } from '../../app/world.ts';
import { Es } from '../../design/Text.tsx';
import { numberWord } from '../../language/numbers.ts';

/** What this day's right answers have earned. */
export function Points({ day }: { day: number }) {
  const found = useJourney();
  if (!found) return null;
  const { world, life, journey } = found;
  const attempts = [...life.attempts].sort((a, b) => a.at - b.at);
  const points = world.pointsFor(attempts);
  const here = attempts.reduce((n, a, i) => n + (a.day === day && (a.sitting === 'lesson' || a.sitting === 'assessment') ? points[i]! : 0), 0);
  if (!here) return null;
  return <p className="mt-6 max-w-prose">Your right answers on Day {day} have earned {here} points. You’re at <Es className="font-bold">nivel {numberWord(journey.level)}</Es>, level {journey.level}.</p>;
}
