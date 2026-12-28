import { Suspense, use } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { useCourse } from '../../app/hooks.ts';
import { NotFound } from '../../app/Problems.tsx';
import { MAIN, SECOND } from '../../content/clip-id.ts';
import { PHASES, phaseOf } from '../../content/phases.ts';
import type { SyllabusDay } from '../../content/syllabus-types.ts';
import { Button, ButtonLink, PlayButton } from '../../design/controls.tsx';
import { Sheet, Sky, Words } from '../../design/Sky.tsx';
import { Es, fit, PageHeading } from '../../design/Text.tsx';
import { Tilde } from '../../design/Tilde.tsx';
import { COURSE_DAYS, daysOfPhase, parseDay } from '../../engine/course.ts';
import { pronounce } from '../../language/pronounce.ts';
import { clipUrl } from '../../services/audio.ts';
import { isWritten, loadLesson } from '../../services/lessons.ts';
import { restartDay } from '../../services/record.ts';
import { Notes } from '../lesson/pages.tsx';
import { KIND, planOf } from './outline.ts';
import { Hour, Objectives } from './Plan.tsx';

export function Day() {
  const day = parseDay(useParams().day);
  const { done, progress } = useCourse();
  const navigate = useNavigate();
  if (day === undefined) return <NotFound />;
  const plan = planOf(day);
  const phase = PHASES[phaseOf(day) - 1]!;
  const written = isWritten(day);
  const begun = progress.find((p) => p.day === day && p.step && p.step !== 'welcome');
  const lesson = `/day/${day}/lesson`;
  return (
    <div data-phase={phase.phase}>
      <Sky phase={phase.phase} clouds held>
        <div className="safe-x flex min-h-[min(38rem,78svh)] flex-col items-center justify-center bg-[radial-gradient(58%_56%_at_50%_58%,rgb(8_18_76/.58),transparent)] pt-20 pb-[calc(var(--radius-sheet)+3rem)] text-center md:pt-28">
          <div className="w-full max-w-60" style={{ viewTransitionName: 'tilde' }}><Tilde days={daysOfPhase(phase.phase)} done={done} current={day} /></div>
          <div className="@container mt-3 w-full max-w-5xl [--most:5.8rem]" style={fit(plan.title.es.length > plan.title.en.length ? plan.title.es : plan.title.en)}>
            <p className="voices voice-en"><Words text={plan.title.en} /></p>
            <PageHeading title={`Day ${day}: ${plan.title.en}`} lang="es" className="voices voice-es"><Words text={plan.title.es} from={180} /></PageHeading>
          </div>
          <p className="focus-in mt-5 [text-shadow:0_1px_18px_rgb(8_18_48/.8)]" style={{ animationDelay: '320ms' }}>
            Day {day} of {COURSE_DAYS}, in {phase.name}. {KIND[plan.kind]}{done.has(day) && ', done'}.
          </p>
          {written && (
            <div className="focus-in mt-7 flex flex-wrap justify-center gap-3" style={{ animationDelay: '420ms' }}>
              <ButtonLink to={lesson} look="field" className="min-h-14! px-8! text-lead!">{!begun ? 'Start the lesson' : begun.step === 'finish' ? 'See what you showed' : 'Continue the lesson'}</ButtonLink>
              {begun && <Button look="glass" className="min-h-14! px-8! text-lead!" onClick={() => void restartDay(day).finally(() => navigate(lesson))}>Start it again</Button>}
            </div>
          )}
        </div>
      </Sky>
      <Sheet className="pb-32 md:pb-20">
      <div className="column safe-x pt-14">
        {!written && <p className="mb-12 max-w-prose note">This lesson isn’t written yet. Here is what it will cover.</p>}
        <div className="grid gap-x-16 gap-y-12 lg:grid-cols-[5fr_6fr]">
          <Objectives plan={plan} />
          <Hour plan={plan} open={written} />
        </div>
        {plan.words.length > 0 && (
          <section aria-labelledby="words" className="mt-16">
            <h2 id="words" className="h-big">New words</h2>
            {written
              ? <Suspense fallback={<p className="mt-5 text-soft">Loading the words</p>}><NewWords plan={plan} /></Suspense>
              : (
                <ul className="panel mt-6 grid px-5 py-3 sm:grid-cols-2 sm:gap-x-12 sm:px-7">
                  {plan.words.map((word) => <li key={word.id} className="flex flex-wrap items-baseline gap-x-3 py-2.5"><Es className="font-bold">{word.es}</Es> <span className="text-soft">{word.en}</span></li>)}
                </ul>
              )}
          </section>
        )}
        {written && <div className="mt-16"><Notes day={day} /></div>}
        <nav aria-label="Days" className="mt-16 flex flex-wrap justify-between gap-4">
          {day > 1 ? <ButtonLink look="quiet" to={`/day/${day - 1}`}>Day {day - 1}</ButtonLink> : <span />}
          <Link to="/course" viewTransition className="inline-flex min-h-12 items-center px-2 underline underline-offset-4 max-sm:order-last max-sm:w-full max-sm:justify-center">All 120 days</Link>
          {day < COURSE_DAYS ? <ButtonLink look="quiet" to={`/day/${day + 1}`}>Day {day + 1}</ButtonLink> : <span />}
        </nav>
      </div>
      </Sheet>
    </div>
  );
}

/** The day's words with their recordings, sound and an example. */
function NewWords({ plan }: { plan: SyllabusDay }) {
  const lesson = use(loadLesson(plan.day));
  return (
    <ul className="mt-6 grid gap-3 lg:grid-cols-2">
      {lesson.vocabulary.items.map((item) => {
        const word = plan.words.find((w) => w.es === item.word);
        return (
          <li key={item.word} className="panel grid grid-cols-[2.75rem_1fr] gap-x-4 gap-y-2.5 px-5 py-5">
            <PlayButton src={clipUrl(plan.day, MAIN, item.word)} text={item.word} />
            <div>
              <p className="flex flex-wrap items-baseline gap-x-3">
                <Es className="text-[1.5rem] leading-tight font-bold">{item.word}</Es>
                <span>{word?.en}</span>
                <span className="font-ipa text-soft"><span className="sr-only">Sounds like </span>/{pronounce(item.word).ipa}/</span>
              </p>
              <p className="mt-1 text-small text-soft">{item.say}</p>
            </div>
            <PlayButton src={clipUrl(plan.day, SECOND, item.example.es)} text={item.example.es} />
            <p className="self-center leading-snug"><Es>{item.example.es}</Es> <span className="block text-small text-soft">{item.example.en}</span></p>
          </li>
        );
      })}
    </ul>
  );
}
