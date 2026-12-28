import { AnimatePresence, motion } from 'motion/react-sync';
import { useState } from 'react';
import { Link } from 'react-router';
import { syllabus } from '../../../content/syllabus/index.ts';
import { useCourse } from '../../app/hooks.ts';
import { PHASES, phaseOf, type Phase } from '../../content/phases.ts';
import { Icon } from '../../design/Icon.tsx';
import { Page } from '../../design/Sky.tsx';
import { Es } from '../../design/Text.tsx';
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
    <Page title="The 120 days" name="Course" es="Los 120 días" intro="Six phases of 20 days, each under its own sky. Days run in order, but you can open any of them whenever you like.">
      <div className="column safe-x grid gap-4 pt-8 sm:pt-12">
        {status !== 'loading' && PHASES.map((phase) => (
          <Band
            key={phase.phase} phase={phase} done={done} next={next}
            open={toggled[phase.phase] ?? phase.phase === here}
            onToggle={(open) => setToggled((t) => ({ ...t, [phase.phase]: open }))}
          />
        ))}
      </div>
    </Page>
  );
}

function Band({ phase, done, next, open, onToggle }: {
  phase: Phase; done: ReadonlySet<number>; next: number | undefined; open: boolean; onToggle: (open: boolean) => void;
}) {
  const days = daysOfPhase(phase.phase);
  const finished = days.filter((day) => done.has(day)).length;
  const id = `phase-${phase.phase}`;
  return (
    <section data-phase={phase.phase} aria-labelledby={`${id}-name`} className="panel overflow-hidden">
      <h2 id={`${id}-name`}>
        <button
          type="button" aria-expanded={open} aria-controls={id} onClick={() => onToggle(!open)}
          data-sky={phase.phase} className="group relative isolate block w-full overflow-hidden rounded-card text-left focus-visible:-outline-offset-8"
        >
          <img src={`${import.meta.env.BASE_URL}skies/sky-${phase.phase}.webp`} alt="" className="absolute inset-0 -z-10 size-full object-cover object-[50%_36%] transition-transform duration-1000 ease-(--ease-glide) group-hover:scale-105" />
          <span aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgb(8_16_70/.52),rgb(8_16_70/.12)_62%,rgb(8_16_70/.26))]" />
          <span className="grid grid-cols-[1fr_auto] items-center gap-x-6 gap-y-3 px-5 py-6 sm:px-8 sm:py-8 md:grid-cols-[1fr_16rem_auto]">
            <span>
              <span className="block h-mid">{phase.name}</span>
              <span className="mt-1.5 block">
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
              <div className="px-5 pt-8 pb-9 sm:px-8">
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
                      <ol className="mt-3">
                        {days.map(planOf).filter((plan) => plan.unit === unit.unit).map((plan) => (
                          <li key={plan.day} className="border-t border-line/50">
                            <Link
                              to={`/day/${plan.day}`} viewTransition aria-current={plan.day === next ? 'step' : undefined}
                              className="grid min-h-14 grid-cols-[2.5rem_1fr_auto] items-center gap-x-2 rounded-[14px] py-2 transition-[background-color,padding] duration-300 hover:bg-ink/6 hover:px-3 focus-visible:-outline-offset-2"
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
