import { Navigate } from 'react-router';
import { useCourse, useInstall, usePreferences, useSummary } from '../../app/hooks.ts';
import { PHASES, phaseOf } from '../../content/phases.ts';
import { Button, ButtonLink } from '../../design/controls.tsx';
import { Focus, Sheet, Sky, Words } from '../../design/Sky.tsx';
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
  if (status === 'loading') return <Sky phase={1} clouds className="min-h-dvh"><span className="sr-only">Loading your progress</span></Sky>;
  if (!welcomed && !progress.length) return <Navigate to="/welcome" replace />;
  if (next === undefined) return <Finished done={done} />;

  const plan = planOf(next);
  const phase = PHASES[phaseOf(next) - 1]!;
  const begun = progress.some((p) => p.day === next && p.step && p.step !== 'welcome');
  const daysHere = daysOfPhase(phase.phase), behind = daysHere.filter((d) => done.has(d)).length;
  return (
    <>
      <Sky phase={phase.phase} clouds held tall className="min-h-[max(100dvh,40rem)]">
        <div className="safe-x flex min-h-[max(100dvh,40rem)] flex-col items-center justify-center gap-y-[clamp(1.25rem,3.4svh,2.25rem)] pt-20 pb-[calc(7.5rem+env(safe-area-inset-bottom))] text-center md:pb-10">
          <div className="@container w-full max-w-6xl" style={fit(plan.title.es.length > plan.title.en.length ? plan.title.es : plan.title.en)}>
            <p className="voices voice-en"><Words text={plan.title.en} /></p>
            <PageHeading title="Today" lang="es" className="voices voice-es"><Words text={plan.title.es} from={260} /></PageHeading>
          </div>
          <div className="focus-in flex flex-col items-center gap-4" style={{ animationDelay: '620ms' }}>
            <div className="flex flex-wrap justify-center gap-3">
              <ButtonLink to={isWritten(next) ? `/day/${next}/lesson` : `/day/${next}`} look="field" className="min-h-14! px-8! text-lead!">{!isWritten(next) ? 'Open' : begun ? 'Continue' : 'Start'} Day {next}</ButtonLink>
              <ButtonLink to="/world" look="glass" className="min-h-14! px-8! text-lead!">Explore the world</ButtonLink>
            </div>
          </div>
          <div className="focus-in glass-deep w-full max-w-2xl rounded-card px-6 pt-4 pb-5 text-left max-sm:px-5" style={{ animationDelay: '800ms' }}>
            <div className="flex items-baseline justify-between gap-4"><p className="text-lead font-semibold tracking-[-0.02em]">{phase.name}</p><p className="tabular-nums">{behind} of {daysHere.length} days</p></div>
            <div style={{ viewTransitionName: 'tilde' }} className="mx-auto mt-1 -mb-1 max-w-md"><Tilde days={daysHere} done={done} current={next} draw /></div>
            <p className="text-on-field-soft">
              {plan.kind === 'lesson' ? '' : `${KIND[plan.kind]}, `}{plan.kind === 'lesson' ? 'About' : 'about'} an hour. Day {next} of {COURSE_DAYS}.
              {!isWritten(next) && ' This lesson isn’t written yet.'}
            </p>
          </div>
        </div>
      </Sky>
      <Sheet className="pt-3 pb-32 md:pb-24">
        {progress.length > 0 && <KeepSafe />}
        {summary && <NextUp recommended={summary.recommended} next={next} />}
        {progress.length > 0 && summary && <Focus><Ideas summary={summary} /></Focus>}
        <div className="column safe-x grid gap-x-16 gap-y-16 pt-20 lg:grid-cols-[5fr_6fr]">
          <Focus><Objectives plan={plan} /></Focus>
          <Focus wait={0.08}><Hour plan={plan} open={isWritten(next)} /></Focus>
        </div>
      </Sheet>
    </>
  );
}

/** For anyone who began in Safari before installing. Shown until it is answered, then never again. */
function KeepSafe() {
  const way = useInstall();
  if (usePreferences().safetySeen || !isApple(way)) return null;
  return (
    <section aria-label="Keep your progress safe" className="column safe-x pt-8">
      <div className="flex flex-wrap items-center justify-between gap-x-10 gap-y-4 rounded-card bg-raised px-6 py-5">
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
  <Sky phase={6} clouds className="min-h-dvh">
    <div className="safe-x flex min-h-dvh flex-col items-center justify-center pb-24 text-center">
      <div className="@container w-full max-w-6xl" style={fit('Los terminaste')}>
        <p className="voices voice-en"><Words text="You did it." /></p>
        <PageHeading title="Today" lang="es" className="voices voice-es"><Words text="Lo hiciste." from={260} /></PageHeading>
      </div>
      <div className="mt-6 w-full max-w-lg"><Tilde days={daysOfPhase(6)} done={done} draw /></div>
      <p className="mt-6 text-title">All 120 days.</p>
      <p className="mt-3 mb-8 max-w-prose text-lead">Every lesson stays open, so you can go back to any day.</p>
      <ButtonLink to="/course" look="field" className="min-h-14! px-8! text-lead!">Open the course</ButtonLink>
    </div>
  </Sky>
);
