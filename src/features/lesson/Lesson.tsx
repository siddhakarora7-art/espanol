import { Suspense, use, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { useParams, useSearchParams } from 'react-router';
import { useCourse, useStudyTime } from '../../app/hooks.ts';
import { NotFound } from '../../app/Problems.tsx';
import { MAIN, SECOND } from '../../content/clip-id.ts';
import { phaseOf } from '../../content/phases.ts';
import type { DayLesson, Exercise } from '../../content/schema.ts';
import type { SyllabusDay } from '../../content/syllabus-types.ts';
import { Button, ButtonLink, PlayButton } from '../../design/controls.tsx';
import { Actions, Frame, Opening, StepTitle } from '../../design/frame.tsx';
import { TapText } from '../../design/TapText.tsx';
import { acceptedAnswers, type Result, type Verdict } from '../../engine/answers.ts';
import { COURSE_DAYS, parseDay } from '../../engine/course.ts';
import { factsOf, SECTIONS, stepsOf, type Section, type Step } from '../../engine/steps.ts';
import { passed, scoresOf } from '../../engine/summary.ts';
import { ExerciseView, NextButton } from '../../exercises/Exercise.tsx';
import { audio, clipUrl } from '../../services/audio.ts';
import { isWritten, loadLesson } from '../../services/lessons.ts';
import * as record from '../../services/record.ts';
import { nextReview, recallOf, type ReviewItem } from '../../services/review.ts';
import { conceptName, KIND, planOf } from '../day/outline.ts';
import { ReviewRun } from '../review/ReviewRun.tsx';
import { Speak, WordByWord } from '../speaking/Speak.tsx';
import { Listen, SpeedChoice, Transcript } from './Dialogue.tsx';
import { Examples, Explain, Notes, Read, RealLife, SelfCheck, Sound, Tables, Welcome, WordPage, Write } from './pages.tsx';
import { Points } from './Points.tsx';
import { Scores } from './Scores.tsx';

const NAMES: Record<Section, string> = { vocabulary: 'Vocabulary', grammar: 'Grammar', listening: 'Listening', speaking: 'Speaking', reading: 'Reading', writing: 'Writing', quiz: 'Quiz' };

export function Lesson() {
  const day = parseDay(useParams().day);
  if (day === undefined || !isWritten(day)) return <NotFound />;
  const waiting = <Frame phase={phaseOf(day)} leaveTo={`/day/${day}`} leave="Leave" label=""><p className="text-soft">Opening Day {day}</p></Frame>;
  return <Suspense fallback={waiting}><Open key={day} day={day} waiting={waiting} /></Suspense>;
}

function Open({ day, waiting }: { day: number; waiting: ReactNode }) {
  const lesson = use(loadLesson(day));
  const plan = planOf(day);
  const steps = useMemo(() => stepsOf(lesson, plan), [lesson, plan]);
  const [params, setParams] = useSearchParams();
  const at = params.get('at');
  const [opened, setOpened] = useState<{ sitting: record.Sitting; jumped: boolean; id: number }>();
  const opens = useRef(0);
  useEffect(() => {
    if (at === null && opens.current) return;
    let live = true;
    const asked = steps.find((s) => s.section === at)?.id;
    void record.openSitting(day, asked).then((sitting) => {
      if (!live) return;
      setOpened({ sitting, jumped: asked !== undefined, id: ++opens.current });
      // Followed once, then dropped: otherwise a refresh would jump back to the start of the section.
      if (at !== null) setParams({}, { replace: true });
    });
    return () => { live = false; };
  }, [day, at, steps, setParams]);
  useEffect(() => () => audio.stop(), []);
  useEffect(() => { document.title = `Day ${day}: ${plan.title.en} | ESPAÑOL`; }, [day, plan]);
  return opened ? <Player key={opened.id} lesson={lesson} plan={plan} steps={steps} sitting={opened.sitting} jumped={opened.jumped} /> : waiting;
}

type Answers = record.Sitting['answers'];

const exercisesIn = (steps: Step[], section?: Section) =>
  steps.flatMap((s) => (s.kind === 'exercise' && (section === undefined || s.section === section) ? [s] : []));
/** First tries that were wrong and have not been put right since. */
const missedIn = (steps: Step[], section: Section, answers: Answers) =>
  exercisesIn(steps, section).filter((s) => answers[s.exercise.id]?.first === 'wrong' && answers[s.exercise.id]?.last === 'wrong').map((s) => s.exercise);

interface PlayerProps { lesson: DayLesson; plan: SyllabusDay; steps: Step[]; sitting: record.Sitting; jumped: boolean }

function Player({ lesson, plan, steps, sitting, jumped }: PlayerProps) {
  const { day } = plan;
  const assessed = plan.kind !== 'lesson';
  const answers = useRef(sitting.answers);
  const [quizAt, setQuizAt] = useState(sitting.quizAt ?? sitting.startedAt);
  const [saving, setSaving] = useState(sitting.saved);
  const skips = (s: Step) => s.kind === 'again' && missedIn(steps, s.section, answers.current).length === 0;
  const [index, setIndex] = useState(() => {
    let i = Math.max(0, steps.findIndex((s) => s.id === sitting.step));
    if (jumped) return i;
    // Answered just before you left: carry on from the next one.
    const here = steps[i]!;
    if (here.kind === 'exercise' && answers.current[here.exercise.id]) i++;
    while (i < steps.length - 1 && skips(steps[i]!)) i++;
    return i;
  });
  useStudyTime(day);
  const step = steps[index]!;
  const report = (work: Promise<unknown>) => void work.catch(() => setSaving(false));
  // Opening may have moved past a step you had already answered.
  useEffect(() => { if (sitting.saved && step.id !== sitting.step) report(record.saveStep(day, step.id)); }, []);

  const goTo = (to: number) => {
    audio.stop();
    if (step.section === 'grammar' && steps[to]!.section === 'listening') report(record.scheduleConcepts(plan, sitting.startedAt));
    setIndex(to);
    report(record.saveStep(day, steps[to]!.id));
  };
  const move = (by: 1 | -1) => {
    let to = index + by;
    while (steps[to] && skips(steps[to]!)) to += by;
    if (steps[to]) goTo(to);
  };
  const next = () => move(1);
  const testing = assessed && step.section === 'quiz' && (step.kind === 'exercise' || step.kind === 'results');
  const back = index > 0 && !testing && <Button look="quiet" className="mr-auto" onClick={() => move(-1)}>Back</Button>;

  const answer = (exercise: Exercise, section: Section) => async (verdict: Verdict, given: string) => {
    const before = answers.current[exercise.id];
    answers.current = { ...answers.current, [exercise.id]: before ? { ...before, last: verdict.result } : { first: verdict.result, last: verdict.result, given } };
    const id = await record.saveAnswer(plan, section, exercise, verdict, given, before ? 'again' : assessed && section === 'quiz' ? 'assessment' : 'lesson');
    if (id !== undefined && !before) answers.current[exercise.id]!.id = id;
    return id;
  };
  const overrule = (exercise: Exercise) => (id: number | undefined) => {
    const now = answers.current[exercise.id]!;
    answers.current = { ...answers.current, [exercise.id]: { ...now, last: 'right', ...(id === now.id ? { first: 'right' as Result } : {}) } };
    if (id !== undefined) report(record.overrule(id));
  };
  const retake = () => {
    const first = steps.findIndex((s) => s.section === 'quiz');
    answers.current = Object.fromEntries(Object.entries(answers.current).filter(([key]) => !exercisesIn(steps, 'quiz').some((s) => s.exercise.id === key)));
    audio.stop();
    setIndex(first);
    record.retakeAssessment(day, steps[first]!.id).then(setQuizAt, () => setSaving(false));
  };

  const page = { lesson, plan };
  const show = (body: ReactNode, label?: string) => <>{body}<Actions>{back}<NextButton onClick={next}>{label}</NextButton></Actions></>;
  const position = step.kind === 'exercise' ? exercisesIn(steps, step.section).findIndex((s) => s.id === step.id) + 1 : 0;

  const body = (): ReactNode => {
    switch (step.kind) {
      case 'welcome': return show(<Welcome {...page} />, 'Start');
      case 'warmup': return <Reviewing title="Review" load={() => nextReview(12, new Set(plan.words.map((w) => w.es)))} back={back} onDone={next} empty="Nothing is due for review today, so go straight on." />;
      case 'word': return show(<WordPage {...page} index={step.index} />);
      case 'recall': return <Reviewing title="Today’s words" load={() => recallOf(lesson, sitting.startedAt)} back={back} onDone={next} empty="You’ve been through today’s words. They come back tomorrow." />;
      case 'explain': return show(<Explain {...page} />);
      case 'tables': return show(<Tables {...page} />);
      case 'examples': return show(<Examples {...page} />, 'Practise it');
      case 'listen': return show(<>
        <StepTitle>{lesson.listening.title}</StepTitle>
        <p className="mt-3 max-w-prose text-lead">{lesson.listening.setting}</p>
        <div className="mt-8"><Listen day={day} listening={lesson.listening} /></div>
        <p className="mt-6 max-w-prose text-soft">Listen twice before you go on. Catch the gist first, then the details. The text comes after the questions.</p>
        <div className="mt-8"><SpeedChoice /></div>
      </>, 'Go to the questions');
      case 'transcript': return show(<><StepTitle>{lesson.listening.title}</StepTitle><p className="mt-2 mb-6 text-soft">Now with the text. Tap any word for its meaning.</p><Transcript day={day} listening={lesson.listening} /></>);
      case 'sound': return show(<Sound {...page} />);
      case 'drill': {
        const drill = lesson.speaking.drills[step.index]!;
        const src = clipUrl(day, MAIN, drill.es);
        return show(<>
          <StepTitle className="mb-3 text-body font-normal text-soft">Say it aloud, {step.index + 1} of {lesson.speaking.drills.length}</StepTitle>
          <TapText es={drill.es} glosses={lesson.listening.glosses} className="text-[clamp(1.75rem,6vw,2.75rem)]! leading-tight font-bold" />
          <p className="mt-2 text-lead text-soft">{drill.en}</p>
          {drill.tip && <p className="mt-3 max-w-prose">{drill.tip}</p>}
          <div className="mt-6 flex flex-wrap items-center gap-3"><PlayButton src={src} text={drill.es} size="size-14" /><PlayButton src={src} text={drill.es} slow size="size-14" /><WordByWord es={drill.es} /></div>
          <Speak key={step.id} day={day} id={step.id} es={drill.es} reference={src} />
        </>);
      }
      case 'respond': return show(<Respond key={step.id} day={day} id={step.id} item={lesson.speaking.respond[step.index]!} />);
      case 'selfcheck': return show(<SelfCheck {...page} />);
      case 'read': return show(<Read {...page} />, 'Go to the questions');
      case 'write': return show(<Write {...page} />);
      case 'again': return <Again key={step.id} day={day} missed={missedIn(steps, step.section, answers.current)} onAnswer={(e) => answer(e, step.section)} onOverrule={overrule} onDone={next} back={back} />;
      case 'results': return <Results plan={plan} steps={steps} answers={answers.current} since={quizAt} onRetake={retake} onNext={next} onFail={() => setSaving(false)} />;
      case 'reallife': return show(<RealLife {...page} />);
      case 'finish': return <Finish plan={plan} steps={steps} answers={answers.current} back={back} onGo={(id) => goTo(steps.findIndex((s) => s.id === id))} onFail={() => setSaving(false)} />;
      case 'exercise': {
        const about = step.section === 'listening' ? <div className="mb-8"><Listen day={day} listening={lesson.listening} /></div>
          : step.section === 'reading' ? <details className="mb-8 panel px-5"><summary className="flex min-h-14 cursor-pointer items-center font-semibold">Show the text again</summary><div className="pt-2 pb-5"><Read {...page} focus={false} /></div></details>
          : undefined;
        return (
          <ExerciseView
            exercise={step.exercise} day={day} mode={testing ? 'assess' : 'learn'} back={back}
            about={<>{<p className="mb-3 text-soft">{testing ? 'Question' : 'Exercise'} {position} of {exercisesIn(steps, step.section).length}{testing && position === 1 && '. Answers are shown at the end.'}</p>}{about}</>}
            onAnswer={answer(step.exercise, step.section)} onOverrule={overrule(step.exercise)} onNext={next}
          />
        );
      }
    }
  };

  return (
    <Frame phase={phaseOf(day)} leaveTo={`/day/${day}`} leave="Leave" label={step.section === 'quiz' && assessed ? KIND[plan.kind] : NAMES[step.section]} progress={{ parts: SECTIONS.length, at: step.kind === 'finish' ? SECTIONS.length : SECTIONS.indexOf(step.section) }}>
      {!saving && <p role="alert" className="mb-8 rounded-card bg-bad/12 px-5 py-4">This browser isn’t saving your answers. You can carry on, but they’ll be lost when you leave. Private browsing and full storage are the usual causes.</p>}
      <div key={`${step.id}${quizAt}`} className="arrive">{body()}</div>
    </Frame>
  );
}

/** Loads a set of review items, then runs it. */
function Reviewing({ title, load, onDone, empty, back }: { title: string; load: () => Promise<ReviewItem[]>; onDone: () => void; empty: string; back: ReactNode }) {
  const [items, setItems] = useState<ReviewItem[]>();
  useEffect(() => { let live = true; load().then((x) => { if (live) setItems(x); }, () => { if (live) setItems([]); }); return () => { live = false; }; }, []);
  if (!items) return <p className="text-soft">Choosing what to review</p>;
  if (items.length) return <ReviewRun items={items} title={title} onDone={onDone} back={back} />;
  return <><StepTitle>{title}</StepTitle><p className="mt-3 text-lead">{empty}</p><Actions>{back}<NextButton onClick={onDone} /></Actions></>;
}

function Respond({ day, id, item }: { day: number; id: string; item: DayLesson['speaking']['respond'][number] }) {
  const [shown, setShown] = useState(false);
  return (
    <>
      <StepTitle className="text-title font-semibold">Your turn to speak</StepTitle>
      <p className="mt-3 max-w-prose text-lead">{item.prompt}</p>
      <Speak day={day} id={id} es={item.prompt} />
      <Button look="quiet" className="mt-8" aria-expanded={shown} onClick={() => setShown(!shown)}>{shown ? 'Hide the example' : 'Hear an example answer'}</Button>
      {shown && (
        <div className="mt-5 grid grid-cols-[2.75rem_1fr] gap-x-4">
          <PlayButton src={clipUrl(day, SECOND, item.model.es)} text={item.model.es} />
          <div><TapText es={item.model.es} className="text-lead!" /><p className="text-soft">{item.model.en}</p></div>
        </div>
      )}
    </>
  );
}

function Again({ day, missed, onAnswer, onOverrule, onDone, back }: {
  day: number; missed: Exercise[]; onDone: () => void; back: ReactNode;
  onAnswer: (e: Exercise) => (verdict: Verdict, given: string) => Promise<number | undefined>; onOverrule: (e: Exercise) => (id: number | undefined) => void;
}) {
  const [list] = useState(missed);
  const [at, setAt] = useState(0);
  const exercise = list[at];
  if (!exercise) return <><StepTitle>That’s the section done</StepTitle><Actions>{back}<NextButton onClick={onDone} /></Actions></>;
  return (
    <ExerciseView
      key={exercise.id} exercise={exercise} day={day} back={at === 0 && back} about={<p className="mb-3 text-soft">Another go at the ones you missed, {at + 1} of {list.length}</p>}
      onAnswer={onAnswer(exercise)} onOverrule={onOverrule(exercise)} onNext={() => (at + 1 < list.length ? setAt(at + 1) : onDone())}
    />
  );
}

const scored = (steps: Step[], answers: Answers, plan: SyllabusDay, section?: Section) =>
  exercisesIn(steps, section).flatMap((s) => {
    const a = answers[s.exercise.id];
    return a ? [{ ...factsOf(s.exercise, s.section, plan), exercise: s.exercise, result: a.first, given: a.given }] : [];
  });

/** What an exercise asked, in a few words. */
const asked = (e: Exercise): string => {
  switch (e.type) {
    case 'gap': return e.sentence.replace('___', '…');
    case 'truefalse': return e.statement;
    case 'correct': return e.given;
    case 'order': return e.en;
    case 'dictation': return e.en;
    case 'conjugate': return e.inf;
    default: return e.prompt;
  }
};

function Results({ plan, steps, answers, since, onRetake, onNext, onFail }: { plan: SyllabusDay; steps: Step[]; answers: Answers; since: number; onRetake: () => void; onNext: () => void; onFail: () => void }) {
  const { done } = useCourse();
  const list = scored(steps, answers, plan, 'quiz');
  const scores = scoresOf(list);
  const wrong = list.filter((a) => a.result === 'wrong');
  const [skipped, setSkipped] = useState(false);
  useEffect(() => { record.saveAssessment(plan.day, since).catch(onFail); }, [plan.day, since]);
  const final = plan.kind === 'phase-final' || plan.kind === 'final';
  const behind = Array.from({ length: plan.day - 1 }, (_, i) => i + 1).filter((d) => !done.has(d)).length;
  return (
    <>
      <StepTitle>Your results</StepTitle>
      <p className="mt-2 max-w-prose text-soft">
        {final ? 'To pass, get 70% in every skill below.' : 'A checkpoint shows what to go back to. There is no pass mark.'} Sounds covers what you know about pronunciation. How you speak isn’t scored, because the app can’t judge it.
      </p>
      <Scores scores={scores} />
      {final && <p className="mt-6 text-lead font-semibold">{passed(scores) ? `Passed: ${KIND[plan.kind].toLowerCase()}, Day ${plan.day}.` : 'Not passed yet. Go back over the weakest skill, then take it again.'}</p>}
      {final && passed(scores) && behind > 0 && plan.day < COURSE_DAYS && (
        <div className="mt-4 note">
          <p className="max-w-prose">{skipped ? `Day ${plan.day + 1} is next once you finish today. The earlier days stay open, and aren’t counted as done.` : `You haven’t done ${behind} of the earlier days. You’ve shown you know this material, so you can skip them.`}</p>
          {!skipped && <Button look="quiet" className="mt-3" onClick={() => { record.skipTo(plan.day).then(() => setSkipped(true), onFail); }}>Skip the earlier days</Button>}
        </div>
      )}
      {wrong.length > 0 && (
        <>
          <h2 className="mt-10 text-lead font-semibold">Look at these again</h2>
          <ul className="mt-3 rows">
            {wrong.map(({ exercise, given }) => (
              <li key={exercise.id} className="py-4">
                <p>{asked(exercise)}</p>
                <p className="mt-1 text-soft">You answered: {given || 'nothing'}</p>
                {exercise.type !== 'match' && <p className="font-semibold text-good">Answer: {acceptedAnswers(exercise)[0]}</p>}
                <p className="mt-1 max-w-prose">{exercise.why}</p>
              </li>
            ))}
          </ul>
        </>
      )}
      <Actions><Button look="quiet" className="mr-auto" onClick={onRetake}>Take it again</Button><NextButton onClick={onNext} /></Actions>
    </>
  );
}

function Finish({ plan, steps, answers, back, onGo, onFail }: { plan: SyllabusDay; steps: Step[]; answers: Answers; back: ReactNode; onGo: (id: string) => void; onFail: () => void }) {
  const { day } = plan;
  const list = scored(steps, answers, plan);
  const open = exercisesIn(steps).filter((s) => !answers[s.exercise.id]);
  const [marked, setMarked] = useState(false);
  const { done } = useCourse();
  const complete = open.length === 0 || marked || done.has(day);
  useEffect(() => { if (complete) record.completeDay(day).catch(onFail); }, [complete, day]);
  const missed = new Map<string, number>();
  for (const a of list) if (a.result === 'wrong') for (const c of a.concepts) missed.set(c, (missed.get(c) ?? 0) + 1);
  const worst = [...missed].sort((a, b) => b[1] - a[1]).slice(0, 4);
  return (
    <>
      <Opening>
        <StepTitle className="h-big text-[clamp(2.4rem,1.6rem+4vw,4.4rem)]! outline-none">{complete ? `Day ${day} is done` : `Day ${day} so far`}</StepTitle>
        <p lang="es" className="voice-es mt-1 text-[clamp(2.5rem,1.7rem+4.2vw,4.7rem)]!">{complete ? '¡Bien hecho!' : 'Casi, casi.'}</p>
      </Opening>
      {!complete && (
        <div className="mt-4 note">
          <p>{open.length === 1 ? 'One question is' : `${open.length} questions are`} still unanswered. Finish them, or mark the day as done if you’ve seen enough.</p>
          <div className="mt-3 flex flex-wrap gap-3">
            <Button onClick={() => onGo(open[0]!.id)}>Go to the first one</Button>
            <Button look="quiet" onClick={() => setMarked(true)}>Mark the day as done</Button>
          </div>
        </div>
      )}
      {list.length > 0 && <><h2 className="mt-8 text-lead font-semibold">What you showed today</h2><p className="mt-1 text-soft">Right on the first try. Sounds covers what you know about pronunciation. Your speaking and free writing are yours to judge, so they aren’t here.</p><Scores scores={scoresOf(list)} /></>}
      {list.length > 0 && <Points day={day} />}
      {worst.length > 0 && <><h2 className="mt-10 text-lead font-semibold">Coming back in your reviews</h2><ul className="mt-3 list-disc space-y-1 pl-5 marker:text-accent">{worst.map(([concept]) => <li key={concept}>{conceptName(concept)}</li>)}</ul></>}
      <div className="mt-12"><Notes day={day} /></div>
      <Actions>
        {back}
        <ButtonLink look="quiet" to="/">Today</ButtonLink>
        {complete && day < COURSE_DAYS && <ButtonLink to={`/day/${day + 1}`}>See Day {day + 1}</ButtonLink>}
      </Actions>
    </>
  );
}
