import { AnimatePresence, motion } from 'motion/react-sync';
import { useState } from 'react';
import { Link } from 'react-router';
import { syllabus } from '../../../content/syllabus/index.ts';
import { useCourse } from '../../app/hooks.ts';
import { PHASES, phaseOf, type Phase } from '../../content/phases.ts';
import { Icon } from '../../design/Icon.tsx';
import { Es, PageHeading } from '../../design/Text.tsx';
import { Tilde } from '../../design/Tilde.tsx';
import { COURSE_DAYS, daysOfPhase } from '../../engine/course.ts';
import { isWritten } from '../../services/lessons.ts';
import { KIND, planOf } from '../day/outline.ts';

export function Course() {
  const { status, done, next } = useCourse();
  // Phases you have opened or closed yourself. Until then, the one you are in is open.
  const [toggled, setToggled] = useState<Record<number, boolean>>({});
  const here = phaseOf(next ?? COURSE_DAYS);
  return (
    <>
      <div className="column safe-x pt-12 pb-10">
        <PageHeading title="Course" className="text-head wide font-bold">The 120 days</PageHeading>
        <p className="mt-4 max-w-prose text-lead text-soft">
          Six phases of 20 days, each with its own colour. Days run in order, but you can open any of them whenever you like.
        </p>
      </div>
      {status !== 'loading' && PHASES.map((phase) => (
        <Band
          key={phase.phase} phase={phase} done={done} next={next}
          open={toggled[phase.phase] ?? phase.phase === here}
          onToggle={(open) => setToggled((t) => ({ ...t, [phase.phase]: open }))}
        />
      ))}
    </>
  );
}

function Band({ phase, done, next, open, onToggle }: {
  phase: Phase; done: ReadonlySet<number>; next: number | undefined; open: boolean; onToggle: (open: boolean) => void;
}) {
  const days = daysOfPhase(phase.phase);
  const finished = days.filter((day) => done.has(day)).length;
  const id = `phase-${phase.phase}`;
  return (
    <section data-phase={phase.phase} aria-labelledby={`${id}-name`}>
      <h2 id={`${id}-name`}>
        <button
          type="button" aria-expanded={open} aria-controls={id} onClick={() => onToggle(!open)}
          className="block w-full bg-field text-left text-on-field focus-visible:-outline-offset-8"
        >
          <span className="column safe-x grid grid-cols-[1fr_auto] items-center gap-x-6 gap-y-3 py-5 md:grid-cols-[1fr_16rem_auto]">
            <span>
              <span className="block text-title wide font-semibold">{phase.name}</span>
              <span className="mt-1 block text-on-field-soft">
                Days {days[0]} to {days.at(-1)}{finished > 0 && `, ${finished} done`}
              </span>
            </span>
            <span className="col-span-2 row-start-2 max-w-80 md:col-span-1 md:row-start-auto">
              <Tilde days={days} done={done} current={next} />
            </span>
            <Icon name="open" className={`col-start-2 row-start-1 size-6 transition-transform md:col-start-auto md:row-start-auto ${open ? 'rotate-180' : ''}`} />
          </span>
        </button>
      </h2>
      <div id={id}>
        <AnimatePresence initial={false}>
          {open && (
            <motion.div initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }} transition={{ duration: 0.28, ease: [0.3, 0, 0.1, 1] }} className="overflow-hidden">
              <div className="column safe-x pt-8 pb-12">
                <p className="max-w-prose">
                  {phase.aim} Its colour is <Es className="font-bold text-accent">{phase.pigment.toLowerCase()}</Es>, {phase.origin}
                </p>
                {!isWritten(days[0]!) && <p className="mt-3 max-w-prose text-soft">These lessons aren’t written yet, but you can see what each day will cover.</p>}
                <div className="mt-8 grid gap-x-12 gap-y-10 md:grid-cols-2">
                  {syllabus.units.filter((unit) => unit.phase === phase.phase).map((unit) => (
                    <section key={unit.unit} aria-labelledby={`unit-${unit.unit}`}>
                      <h3 id={`unit-${unit.unit}`} className="text-lead font-semibold">
                        <Es>{unit.title.es}</Es> <span className="block text-body font-normal text-soft">{unit.title.en}</span>
                      </h3>
                      <ol className="mt-3 border-t border-line">
                        {days.map(planOf).filter((plan) => plan.unit === unit.unit).map((plan) => (
                          <li key={plan.day} className="border-b border-line">
                            <Link
                              to={`/day/${plan.day}`} viewTransition aria-current={plan.day === next ? 'step' : undefined}
                              className="grid min-h-14 grid-cols-[2.5rem_1fr_auto] items-center gap-x-2 py-2 hover:bg-raised focus-visible:-outline-offset-2"
                            >
                              <span className={`text-lead tabular-nums ${plan.day === next ? 'font-bold text-accent' : 'text-soft'}`}><span className="sr-only">Day </span>{plan.day}</span>
                              <span>
                                <Es className="block leading-snug">{plan.title.es}</Es>
                                <span className="block text-small text-soft">{plan.title.en}</span>
                              </span>
                              <span className="pr-1 text-small text-accent">
                                {done.has(plan.day) ? <><Icon name="done" className="size-6" /><span className="sr-only">Done</span></> : plan.day === next ? 'You’re here' : plan.kind === 'phase-final' ? KIND[plan.kind] : ''}
                              </span>
                            </Link>
                          </li>
                        ))}
                      </ol>
                    </section>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
