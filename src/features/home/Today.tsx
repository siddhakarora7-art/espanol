import { Navigate } from 'react-router';
import { useCourse, useInstall, usePreferences, useSummary } from '../../app/hooks.ts';
import { PHASES, phaseOf } from '../../content/phases.ts';
import { Button, ButtonLink } from '../../design/controls.tsx';
import { Field } from '../../design/Field.tsx';
import { fit, PageHeading } from '../../design/Text.tsx';
import { Tilde } from '../../design/Tilde.tsx';
import { COURSE_DAYS, daysOfPhase } from '../../engine/course.ts';
import { isApple } from '../../services/install.ts';
import { isWritten } from '../../services/lessons.ts';
import { preferences } from '../../services/preferences.ts';
import { Ideas } from './Ideas.tsx';
import { NextUp } from '../progress/NextUp.tsx';
import { KIND, planOf } from '../day/outline.ts';
import { Hour, Objectives } from '../day/Plan.tsx';

export function Today() {
  const { status, progress, done, next } = useCourse();
  const { welcomed } = usePreferences();
  const summary = useSummary();
  if (status === 'loading') return <Field phase={1} className="min-h-[70dvh]"><span className="sr-only">Loading your progress</span></Field>;
  if (!welcomed && !progress.length) return <Navigate to="/welcome" replace />;
  if (next === undefined) return <Finished done={done} />;

  const plan = planOf(next);
  const phase = PHASES[phaseOf(next) - 1]!;
  const begun = progress.some((p) => p.day === next && p.step && p.step !== 'welcome');
  return (
    <>
      <Field phase={phase.phase}>
        <div className="column safe-x @container pt-8 pb-10 md:pt-12 md:pb-14">
          <div className="max-w-[min(48rem,90svh)]" style={{ viewTransitionName: 'tilde' }}>
            <Tilde days={daysOfPhase(phase.phase)} done={done} current={next} draw />
          </div>
          <PageHeading title="Today" lang="es" className="headline -mt-1 text-balance" style={fit(plan.title.es)}>{plan.title.es}</PageHeading>
          <p className="mt-3 text-title">{plan.title.en}</p>
          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
            <ButtonLink to={isWritten(next) ? `/day/${next}/lesson` : `/day/${next}`} look="field">{!isWritten(next) ? 'Open' : begun ? 'Continue' : 'Start'} Day {next}</ButtonLink>
            <p className="text-on-field-soft">
              {plan.kind === 'lesson' ? '' : `${KIND[plan.kind]}, `}{plan.kind === 'lesson' ? 'About' : 'about'} an hour. Day {next} of {COURSE_DAYS}, in {phase.name}.
              {!isWritten(next) && ' This lesson isn’t written yet.'}
            </p>
          </div>
        </div>
      </Field>
      {progress.length > 0 && <KeepSafe />}
      {summary && <NextUp recommended={summary.recommended} next={next} />}
      {progress.length > 0 && summary && <Ideas summary={summary} />}
      <div className="column safe-x grid gap-x-16 gap-y-12 py-12 lg:grid-cols-[5fr_6fr]">
        <Objectives plan={plan} />
        <Hour plan={plan} open={isWritten(next)} />
      </div>
    </>
  );
}

/** For anyone who began in Safari before installing. Shown until it is answered, then never again. */
function KeepSafe() {
  const way = useInstall();
  if (usePreferences().safetySeen || !isApple(way)) return null;
  return (
    <section aria-label="Keep your progress safe" className="border-b border-line bg-raised">
      <div className="column safe-x flex flex-wrap items-center justify-between gap-x-10 gap-y-4 py-5">
        <p className="max-w-prose">Safari can delete your progress if you use it for a week without opening ESPAÑOL. The installed app isn’t affected, and moving takes about two minutes.</p>
        <div className="flex flex-wrap gap-3">
          <ButtonLink to="/settings/app" look="quiet">Show me how</ButtonLink>
          <Button look="quiet" onClick={() => preferences.set({ safetySeen: true })}>Not now</Button>
        </div>
      </div>
    </section>
  );
}

const Finished = ({ done }: { done: ReadonlySet<number> }) => (
  <Field phase={6} className="min-h-dvh">
    <div className="column safe-x @container pt-8 pb-14 md:pt-12">
      <div className="max-w-3xl"><Tilde days={daysOfPhase(6)} done={done} draw /></div>
      <PageHeading title="Today" lang="es" className="headline" style={fit('Lo hiciste')}>Lo hiciste</PageHeading>
      <p className="mt-3 text-title">You did it: all 120 days.</p>
      <p className="mt-4 mb-8 max-w-prose text-lead">Every lesson stays open, so you can go back to any day.</p>
      <ButtonLink to="/course" look="field">Open the course</ButtonLink>
    </div>
  </Field>
);
