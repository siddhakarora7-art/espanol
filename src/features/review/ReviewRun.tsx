import { useEffect, useState, type ReactNode } from 'react';
import { usePreferences } from '../../app/hooks.ts';
import { MAIN, SECOND } from '../../content/clip-id.ts';
import { Button, PlayButton } from '../../design/controls.tsx';
import { Actions, StepTitle } from '../../design/frame.tsx';
import { Es } from '../../design/Text.tsx';
import type { Result } from '../../engine/answers.ts';
import type { Grade } from '../../engine/memory.ts';
import { NextButton, ExerciseView } from '../../exercises/Exercise.tsx';
import { pronounce } from '../../language/pronounce.ts';
import { audio, clipUrl } from '../../services/audio.ts';
import { gradeCard, overrule, saveReviewAnswer } from '../../services/record.ts';
import type { ReviewItem } from '../../services/review.ts';

const GRADE: Record<Result, Grade> = { right: 'good', nearly: 'hard', wrong: 'again' };

/** Runs through a set of review items. Anything forgotten comes round once more before the end. */
export function ReviewRun({ items, title, onDone, back }: { items: ReviewItem[]; title: string; onDone: (remembered: number) => void; back?: ReactNode }) {
  const [queue, setQueue] = useState(() => items.map((item) => ({ item, again: false })));
  const [at, setAt] = useState(0);
  const [remembered, setRemembered] = useState(0);
  const { item, again } = queue[at]!;

  const next = (grade: Grade) => {
    audio.stop();
    const total = remembered + (again || grade === 'again' ? 0 : 1);
    if (!again && item.card) void gradeCard(item.card.id, grade).catch(() => { /* Reported at the top of the page. */ });
    const more = !again && grade === 'again' ? [...queue, { item, again: true }] : queue;
    setQueue(more);
    setRemembered(total);
    if (at + 1 < more.length) setAt(at + 1);
    else onDone(total);
  };
  const label = <p className="mb-3 text-soft">{title}, {at + 1} of {queue.length}{again && '. Once more, because you missed it.'}</p>;
  const key = `${item.key}${again}`;
  return item.kind === 'recognise'
    ? <Flashcard key={key} item={item} label={label} back={at === 0 && back} again={again} onGrade={next} />
    : (
      <ExerciseView
        key={key} exercise={item.exercise} day={item.plan.day} about={label} back={at === 0 && back}
        onAnswer={async (verdict, given) => (again ? undefined : saveReviewAnswer(item.key, item.plan, item.facts, verdict.result, given))}
        onOverrule={(id) => { if (id !== undefined) void overrule(id); }}
        onNext={(result) => next(GRADE[result])}
      />
    );
}

/** Spanish first. You recall the meaning, look, then say honestly how it went. */
function Flashcard({ item, label, onGrade, back, again }: { item: Extract<ReviewItem, { kind: 'recognise' }>; label: ReactNode; onGrade: (grade: Grade) => void; back?: ReactNode; again: boolean }) {
  const [shown, setShown] = useState(false);
  const { speed } = usePreferences();
  const { plan, word, about } = item;
  const src = clipUrl(plan.day, MAIN, word.es);
  useEffect(() => { void audio.play(src, speed, { quiet: true }); }, [src]);
  return (
    <article>
      {label}
      <div className="flex min-h-[45dvh] flex-col justify-center">
        <StepTitle lang="es" className="font-es text-[clamp(2.75rem,11vw,5.5rem)] leading-none font-extrabold text-balance">{word.es}</StepTitle>
        <div className="mt-6 flex items-center gap-4">
          <PlayButton src={src} text={word.es} size="size-14" />
          <p className="font-ipa text-lead text-soft"><span className="sr-only">Sounds like </span>/{pronounce(word.es).ipa}/</p>
        </div>
        {shown && (
          <div role="status" className="mt-8 border-l-4 border-accent pl-4">
            <p className="text-title font-semibold">{word.en}</p>
            <div className="mt-4 flex items-center gap-4">
              <PlayButton src={clipUrl(plan.day, SECOND, about.example.es)} text={about.example.es} />
              <p className="leading-snug"><Es className="text-lead">{about.example.es}</Es><span className="block text-soft">{about.example.en}</span></p>
            </div>
          </div>
        )}
      </div>
      <Actions>
        {back}
        {!shown
          ? <><p className="mr-auto text-soft max-sm:hidden">What does it mean?</p><NextButton onClick={() => setShown(true)}>Show the meaning</NextButton></>
          : again
            ? <NextButton onClick={() => onGrade('good')} />
            : <>
                <Button look="quiet" onClick={() => onGrade('again')}>Forgot it</Button>
                <Button look="quiet" onClick={() => onGrade('hard')}>Took a while</Button>
                <NextButton onClick={() => onGrade('good')}>Knew it</NextButton>
              </>}
      </Actions>
    </article>
  );
}
