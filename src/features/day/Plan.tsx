import { Link } from 'react-router';
import type { SyllabusDay } from '../../content/syllabus-types.ts';
import { hourOf } from './outline.ts';

export const Objectives = ({ plan }: { plan: SyllabusDay }) => (
  <section aria-labelledby="objectives">
    <h2 id="objectives" className="text-head font-bold tracking-[-0.045em]">By the end you can</h2>
    <ul className="mt-5 space-y-3 text-lead">
      {plan.objectives.map((o) => <li key={o.text}>{o.text}</li>)}
    </ul>
  </section>
);

/** The six blocks in order. The left column is the running time, so the order means something. `open` makes each block a way in. */
export const Hour = ({ plan, open = false }: { plan: SyllabusDay; open?: boolean }) => (
  <section aria-labelledby="hour">
    <h2 id="hour" className="text-head font-bold tracking-[-0.045em]">The hour, ten minutes each</h2>
    <ol className="mt-5 border-t border-line">
      {hourOf(plan).map((block) => (
        <li key={block.skill} className="grid grid-cols-[6.5rem_1fr] gap-x-4 border-b border-line py-3">
          <h3 className="font-semibold">
            {open ? <Link to={`/day/${plan.day}/lesson?at=${block.skill}`} className="-my-2.5 inline-flex min-h-11 items-center underline decoration-soft underline-offset-4 hover:decoration-ink">{block.name}</Link> : block.name}
          </h3>
          <div className="text-soft">{block.about.map((line) => <p key={line}>{line}</p>)}</div>
        </li>
      ))}
    </ol>
  </section>
);
