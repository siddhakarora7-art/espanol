import { Link } from 'react-router';
import { useJourney } from '../../app/world.ts';
import { Icon } from '../../design/Icon.tsx';
import { Es } from '../../design/Text.tsx';
import { numberWord } from '../../language/numbers.ts';
import type { Badge } from '../../world/journey.ts';
import { Section } from './Progress.tsx';

const points = (n: number) => `${n.toLocaleString('en')} ${n === 1 ? 'point' : 'points'}`;

export function Level() {
  const found = useJourney();
  if (!found) return null;
  const { xp, level, into, span } = found.journey;
  return (
    <Section id="level" title="Level" intro="It counts work, not ability. For how good your Spanish is, look at your skills.">
      <p className="flex flex-wrap items-baseline gap-x-4"><Es className="text-head! leading-none font-extrabold">Nivel {numberWord(level)}</Es><span className="text-soft">Level {level}</span></p>
      <div aria-hidden="true" className="mt-5 h-2.5 overflow-hidden rounded-[2px] bg-line"><div className="h-full bg-accent" style={{ width: `${(into / span) * 100}%` }} /></div>
      <p className="mt-2 text-soft tabular-nums">{points(xp)} so far. {points(span - into)} to level {level + 1}.</p>
      <details className="mt-3"><summary className="inline-flex min-h-11 cursor-pointer items-center text-soft underline underline-offset-4">What earns points</summary>
        <ul className="max-w-prose list-disc space-y-1 pb-2 pl-5 marker:text-accent">
          <li>A right answer earns 5, or 10 if you had to write or build the Spanish yourself. Each question counts once.</li>
          <li>Remembering something in review earns 5 after a day, 15 after a week and 30 after three weeks.</li>
          <li>Assessments earn up to 100, and finals up to 200, at your best result.</li>
          <li>Each new ending of a conversation earns 20, or 10 if you translated a line.</li>
          <li>Opening the app earns nothing, and staying away costs nothing.</li>
        </ul>
      </details>
    </Section>
  );
}

function Row({ badge: b }: { badge: Badge }) {
  const done = b.have >= b.of;
  return (
    <li className="grid grid-cols-[2rem_1fr_auto] items-start gap-x-4 border-b border-line py-3.5">
      <span aria-hidden="true" className={`mt-0.5 grid size-7 place-items-center rounded-[2px] ${done ? 'bg-accent text-ground' : 'border-2 border-line'}`}>{done && <Icon name="done" className="size-5" />}</span>
      <div><h4 className={done ? 'font-semibold' : ''}>{b.name}</h4>{!done && <p className="text-soft">{b.how}</p>}</div>
      <p className="text-soft tabular-nums">{done ? 'Earned' : b.of > 1 ? `${b.have.toLocaleString('en')} of ${b.of.toLocaleString('en')}` : ''}</p>
    </li>
  );
}

export function Badges() {
  const found = useJourney();
  if (!found) return null;
  const { badges, collected } = found.journey;
  const earned = badges.filter((b) => b.have >= b.of);
  const groups = [...new Set(badges.map((b) => b.group))];
  return (
    <Section id="badges" title="Badges" intro={<>Each one names something you’ve shown you can do. They can’t be lost. <Link to="/world/cards" className="text-ink underline underline-offset-4">See your {collected.size} word cards</Link></>}>
      {earned.length ? <><h3 className="sr-only">Earned</h3><ul className="border-t border-line">{earned.map((b) => <Row key={b.id} badge={b} />)}</ul></> : <p className="text-lead">None yet. The first is usually a conversation: meet someone, and don’t translate a line.</p>}
      <details className="mt-5"><summary className="inline-flex min-h-11 cursor-pointer items-center text-soft underline underline-offset-4">{badges.length - earned.length} more to earn</summary>
        {groups.map((group) => {
          const open = badges.filter((b) => b.group === group && b.have < b.of);
          return open.length > 0 && <div key={group}><h3 className="mt-6 mb-2 font-semibold">{group}</h3><ul className="border-t border-line">{open.map((b) => <Row key={b.id} badge={b} />)}</ul></div>;
        })}
      </details>
    </Section>
  );
}
