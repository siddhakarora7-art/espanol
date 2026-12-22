import { useEffect, useState } from 'react';
import { useParams } from 'react-router';
import { syllabus } from '../../../content/syllabus/index.ts';
import { useCourse, useStudyTime } from '../../app/hooks.ts';
import { phaseOf } from '../../content/phases.ts';
import { Button, ButtonLink } from '../../design/controls.tsx';
import { Actions, Frame, StepTitle } from '../../design/frame.tsx';
import { COURSE_DAYS } from '../../engine/course.ts';
import { nextReview, practiceOn, type ReviewItem } from '../../services/review.ts';
import { gradeConcept } from '../../services/record.ts';
import { ReviewRun } from '../review/ReviewRun.tsx';

const LIMIT = 20;

/** A review session, or extra practice on one grammar topic. */
export function ReviewPage() {
  const { concept } = useParams();
  const topic = concept ? syllabus.concepts[concept] : undefined;
  const { next } = useCourse();
  const [items, setItems] = useState<ReviewItem[]>();
  const [round, setRound] = useState(0);
  const [result, setResult] = useState<number>();
  useStudyTime();
  useEffect(() => {
    let live = true;
    setItems(undefined);
    setResult(undefined);
    (topic ? practiceOn(concept!) : nextReview(LIMIT)).then((x) => { if (live) setItems(x); }, () => { if (live) setItems([]); });
    return () => { live = false; };
  }, [concept, round]);
  const title = topic?.name ?? 'Review';
  useEffect(() => { document.title = `${title} | ESPAÑOL`; }, [title]);

  const finish = (remembered: number) => {
    setResult(remembered);
    if (topic && items?.length) void gradeConcept(concept!, remembered / items.length).catch(() => { /* Reported on the next page. */ });
  };
  return (
    <Frame phase={phaseOf(next ?? COURSE_DAYS)} leaveTo="/practice" leave="Leave" label={topic ? 'Extra practice' : 'Review'}>
      {!items ? <p className="text-soft">Choosing what to review</p>
        : !items.length ? (
          <>
            <StepTitle>{topic ? title : 'Nothing is due right now'}</StepTitle>
            <p className="mt-3 max-w-prose text-lead">{topic ? 'Open the lesson that teaches this first. Then there’ll be exercises to practise with.' : 'Reviews come back when you’re about to forget something.'}</p>
            <Actions><ButtonLink to="/practice">Back to Practise</ButtonLink></Actions>
          </>
        ) : result === undefined ? <ReviewRun key={round} items={items} title={title} onDone={finish} />
        : (
          <>
            <StepTitle>{result} of {items.length} remembered</StepTitle>
            <p className="mt-3 max-w-prose text-lead">{result === items.length ? 'All of it. These will stay away longer now.' : 'What you missed comes back sooner. The rest will stay away longer.'}</p>
            <Actions><ButtonLink look="quiet" to="/practice">Done</ButtonLink><Button onClick={() => setRound(round + 1)}>{topic ? 'Practise more' : 'Review more'}</Button></Actions>
          </>
        )}
    </Frame>
  );
}
