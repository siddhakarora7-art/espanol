import { useEffect, useState } from 'react';
import { useParams } from 'react-router';
import { useCourse, useStudyTime } from '../../app/hooks.ts';
import { NotFound } from '../../app/Problems.tsx';
import { phaseOf } from '../../content/phases.ts';
import { Button, ButtonLink } from '../../design/controls.tsx';
import { Actions, Frame, StepTitle } from '../../design/frame.tsx';
import { COURSE_DAYS } from '../../engine/course.ts';
import { dateKey } from '../../engine/dates.ts';
import { drill, type ReviewItem } from '../../services/review.ts';
import { ReviewRun } from '../review/ReviewRun.tsx';

const KINDS = { order: 'Word order', gap: 'Fill the gaps' } as const;

/** Eight sentences of one kind, from the lessons you've opened. */
export function Drill() {
  const { type } = useParams();
  const { next } = useCourse();
  const [round, setRound] = useState(0);
  const [items, setItems] = useState<ReviewItem[]>();
  const [result, setResult] = useState<number>();
  useStudyTime();
  const kind = type === 'order' || type === 'gap' ? type : undefined;
  useEffect(() => {
    if (!kind) return;
    let live = true;
    document.title = `${KINDS[kind]} | ESPAÑOL`;
    setItems(undefined);
    setResult(undefined);
    drill(kind, `${dateKey(Date.now())} ${round}`).then((x) => { if (live) setItems(x); }, () => { if (live) setItems([]); });
    return () => { live = false; };
  }, [kind, round]);
  if (!kind) return <NotFound />;
  return (
    <Frame phase={phaseOf(next ?? COURSE_DAYS)} leaveTo="/practice/lab" leave="Leave" label="Grammar lab">
      {!items ? <p className="text-soft">Choosing sentences</p>
        : !items.length ? <><StepTitle>{KINDS[kind]}</StepTitle><p className="mt-3 max-w-prose text-lead">The sentences come from lessons you’ve opened. Start Day 1, and there’ll be some here.</p><Actions><ButtonLink to="/">Go to Today</ButtonLink></Actions></>
        : result === undefined ? <ReviewRun key={round} items={items} title={KINDS[kind]} onDone={setResult} />
        : <><StepTitle>{result} of {items.length} right at the first try</StepTitle><p className="mt-3 max-w-prose text-lead">{result === items.length ? 'Not one mistake.' : 'You’ve seen what the others should be. They’ll turn up again.'}</p><Actions><ButtonLink look="quiet" to="/practice/lab">Done</ButtonLink><Button onClick={() => setRound(round + 1)}>Eight more</Button></Actions></>}
    </Frame>
  );
}
