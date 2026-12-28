import { useState } from 'react';
import { Button, PlayButton } from '../../design/controls.tsx';
import { Es } from '../../design/Text.tsx';
import { NextButton } from '../../exercises/Exercise.tsx';
import { OptionAnswer } from '../../exercises/inputs.tsx';

export interface Question {
  id: string; question: string; options: string[]; answer: number; why: string;
  /** A Spanish sentence the question is about. */
  es?: string;
  /** The whole answer, read aloud once it's given. */
  say?: { es: string; src: string };
}

/** A few questions, one after another, each explained as soon as it's answered. */
export function Questions({ list, save, praise, retry }: {
  list: readonly Question[]; praise: string; retry: string;
  /** Left out where answers aren't kept. */
  save?: (id: string, right: boolean, given: string) => Promise<unknown>;
}) {
  const [at, setAt] = useState(0);
  const [chosen, setChosen] = useState<number>();
  const [right, setRight] = useState(0);
  const [failed, setFailed] = useState(false);
  const q = list[at];
  if (!q) return (
    <div role="status">
      <p className="text-lead font-semibold">{right === list.length ? 'All of them right.' : `${right} of ${list.length} right.`}</p>
      <p className="mt-1 text-soft">{right === list.length ? praise : retry}</p>
      <Button look="quiet" className="mt-4" onClick={() => { setAt(0); setRight(0); }}>Answer them again</Button>
    </div>
  );
  const choose = (i: number) => {
    if (chosen !== undefined) return;
    setChosen(i);
    if (i === q.answer) setRight(right + 1);
    save?.(q.id, i === q.answer, q.options[i]!).catch(() => setFailed(true));
  };
  const next = () => {
    setChosen(undefined);
    setAt(at + 1);
  };
  return (
    <div>
      <p className="text-soft">Question {at + 1} of {list.length}</p>
      <h3 className="mt-1 mb-4 max-w-prose text-lead font-semibold">{q.es && <Es className="block text-title!">{q.es}</Es>}<span className={q.es ? 'font-normal text-soft' : ''}>{q.question}</span></h3>
      <OptionAnswer key={q.id} label={q.question} options={q.options} chosen={chosen} answer={q.answer} reveal={chosen !== undefined} onChoose={choose} />
      {chosen !== undefined && (
        <div role="status" className={`mt-6 arrive rounded-card px-5 py-4 ${chosen === q.answer ? 'bg-good/12' : 'bg-bad/12'}`}>
          <p className={`font-semibold ${chosen === q.answer ? 'text-good' : 'text-bad'}`}>{chosen === q.answer ? 'Right' : 'Not quite'}</p>
          {q.say && <div className="mt-2 flex items-center gap-3"><PlayButton src={q.say.src} text={q.say.es} /><Es className="text-lead!">{q.say.es}</Es></div>}
          <p className="mt-2 mb-4 max-w-prose">{q.why}</p>
          <NextButton onClick={next}>{at + 1 === list.length ? 'See how you did' : 'Next question'}</NextButton>
        </div>
      )}
      {failed && <p role="alert" className="mt-4 text-bad">This answer couldn’t be saved. You can carry on, but it won’t count.</p>}
    </div>
  );
}
