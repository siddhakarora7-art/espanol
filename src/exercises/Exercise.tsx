import { useEffect, useRef, useState, type ReactNode } from 'react';
import { usePreferences } from '../app/hooks.ts';
import { MAIN, SECOND } from '../content/clip-id.ts';
import { answerText } from '../content/clips.ts';
import type { Exercise } from '../content/schema.ts';
import { Button, PlayButton } from '../design/controls.tsx';
import { Actions, StepTitle } from '../design/frame.tsx';
import { Icon } from '../design/Icon.tsx';
import { Es } from '../design/Text.tsx';
import { check, compare, type Given, type Result, type Verdict } from '../engine/answers.ts';
import { isSpanish } from '../engine/language.ts';
import { PERSON_LABELS } from '../language/conjugate.ts';
import { TENSE_LABELS } from '../language/labels.ts';
import { audio, clipUrl } from '../services/audio.ts';
import { db } from '../services/db.ts';
import { GapAnswer, MatchAnswer, OptionAnswer, OrderAnswer, TextAnswer } from './inputs.tsx';

export interface ExerciseProps {
  exercise: Exercise;
  /** The day it comes from, which says where its recordings are. */
  day: number;
  /** Assessments keep the answer to themselves until the end. */
  mode?: 'learn' | 'assess';
  /** Text or audio the question is about. */
  about?: ReactNode;
  /** Saves the answer. Resolves to its id, so it can be overruled. */
  onAnswer: (verdict: Verdict, given: string) => Promise<number | undefined>;
  onNext: (result: Result) => void;
  /** Offers "My answer means the same" on a translation. */
  onOverrule?: (id: number | undefined) => void;
  back?: ReactNode;
}

const TITLES: Partial<Record<Exercise['type'], string>> = {
  truefalse: 'True or false?', gap: 'Fill the gap', order: 'Put the words in order', correct: 'Find the mistake and fix it', dictation: 'Write what you hear',
};
const TRUE_FALSE = ['True', 'False'];
const TYPED = ['gap', 'translate', 'correct', 'dictation', 'conjugate'];

export function ExerciseView({ exercise: e, day, mode = 'learn', about, onAnswer, onNext, onOverrule, back }: ExerciseProps) {
  const [text, setText] = useState(e.type === 'correct' ? e.given : '');
  const [order, setOrder] = useState<number[]>([]);
  const [chosen, setChosen] = useState<number>();
  const [pairs, setPairs] = useState<number>();
  const [verdict, setVerdict] = useState<Verdict>();
  const [saved, setSaved] = useState<number>();
  const [failed, setFailed] = useState(false);
  const busy = useRef(false);
  const { speed } = usePreferences();
  const locked = verdict !== undefined;
  const hearing = e.type === 'dictation' ? { voice: MAIN, text: e.es } : 'audio' in e && e.audio ? { voice: SECOND, text: e.audio } : undefined;
  const src = hearing && clipUrl(day, hearing.voice, hearing.text);

  // Listening questions start by themselves, because hearing it is the question.
  useEffect(() => { if (src) void audio.play(src, speed, { quiet: true }); }, [src]);

  const given: Given | undefined = e.type === 'choice' ? chosen : e.type === 'truefalse' ? (chosen === undefined ? undefined : chosen === 0)
    : e.type === 'match' ? pairs : e.type === 'order' ? (order.length ? order.map((i) => e.words[i]).join(' ') : undefined) : text.trim() || undefined;

  const submit = async (value: Given | undefined) => {
    if (busy.current || value === undefined) return;
    busy.current = true;
    const result = check(e, value);
    const shown = e.type === 'choice' ? (e.options[value as number] ?? '') : e.type === 'truefalse' ? (value === -1 ? '' : value ? 'True' : 'False') : e.type === 'match' ? `${value} wrong pairs` : String(value);
    if (mode === 'learn') setVerdict(result);
    try { setSaved(await onAnswer(result, shown)); } catch { setFailed(true); }
    if (mode === 'assess') onNext(result.result);
  };
  const choose = (index: number) => {
    setChosen(index);
    if (mode === 'learn') void submit(e.type === 'truefalse' ? index === 0 : index);
  };
  const giveUp = () => void submit(e.type === 'choice' || e.type === 'truefalse' ? -1 : e.type === 'match' ? 99 : '');

  const title = e.type === 'choice' || e.type === 'match' ? e.prompt : e.type === 'translate' ? `Write this in ${e.to === 'es' ? 'Spanish' : 'English'}` : e.type === 'conjugate' ? 'Give the verb form' : TITLES[e.type]!;
  const passage = 'passage' in e ? e.passage : undefined;
  const statement = e.type === 'truefalse' ? e.statement : undefined;

  return (
    <article>
      {about}
      <StepTitle focus={!TYPED.includes(e.type)}>{title}</StepTitle>
      {passage && <blockquote className="mt-5 border-l-4 border-accent pl-4 text-lead"><Es>{passage}</Es></blockquote>}
      {hearing && src && (
        <div className="mt-5 flex items-center gap-3">
          <PlayButton src={src} text={hearing.text} hidden={!locked} size="size-14" />
          <PlayButton src={src} text={hearing.text} hidden={!locked} slow size="size-14" />
          {locked && e.type !== 'dictation' && <Es className="text-lead">{hearing.text}</Es>}
        </div>
      )}
      {statement && <p lang={isSpanish([statement]) ? 'es' : undefined} className={`mt-5 text-lead ${isSpanish([statement]) ? 'es' : ''}`}>{statement}</p>}
      {(e.type === 'gap' || e.type === 'order' || e.type === 'correct') && <p className="mt-2 text-lead text-soft">{e.en}</p>}
      {e.type === 'gap' && e.hint && <p className="mt-1 text-soft">Hint: {e.hint}</p>}
      {e.type === 'translate' && <p className="mt-4 text-lead" lang={e.to === 'en' ? 'es' : undefined}>{e.to === 'en' ? <Es>{e.prompt}</Es> : e.prompt}</p>}
      {e.type === 'conjugate' && <p className="mt-4 text-lead"><Es className="font-bold">{e.inf}</Es>, {TENSE_LABELS[e.tense]}, <Es>{PERSON_LABELS[e.person]}</Es></p>}

      <div className="mt-6">
        {e.type === 'choice' && <OptionAnswer label="Answers" options={e.options} chosen={chosen} answer={e.answer} reveal={locked} onChoose={choose} />}
        {e.type === 'truefalse' && <OptionAnswer label="Answers" options={TRUE_FALSE} chosen={chosen} answer={e.answer ? 0 : 1} reveal={locked} onChoose={choose} />}
        {e.type === 'gap' && <GapAnswer exercise={e} value={text} onChange={setText} onSubmit={() => void submit(given)} locked={locked} />}
        {e.type === 'order' && <OrderAnswer words={e.words} value={order} onChange={setOrder} locked={locked} />}
        {e.type === 'match' && <MatchAnswer exercise={e} locked={locked} onDone={(mistakes) => { setPairs(mistakes); if (mode === 'learn') void submit(mistakes); }} />}
        {(e.type === 'translate' || e.type === 'correct' || e.type === 'dictation' || e.type === 'conjugate') && (
          <TextAnswer label={title} value={text} onChange={setText} onSubmit={() => void submit(given)} locked={locked} spanish={e.type !== 'translate' || e.to === 'es'} />
        )}
      </div>

      {verdict && <Feedback exercise={e} day={day} verdict={verdict} given={given === undefined || typeof given !== 'string' ? '' : given} onOverrule={onOverrule && (() => { onOverrule(saved); setVerdict({ ...verdict, result: 'right' }); })} />}
      {failed && <p role="alert" className="mt-4 text-bad">This answer couldn’t be saved. Check that your device has free space, then carry on.</p>}

      <Actions>
        {back}
        {locked
          ? <NextButton onClick={() => onNext(verdict.result)} />
          : <>
              <Button look="quiet" onClick={giveUp}>I don’t know</Button>
              {(mode === 'assess' || (e.type !== 'choice' && e.type !== 'truefalse' && e.type !== 'match')) && <Button disabled={given === undefined} onClick={() => void submit(given)}>{mode === 'assess' ? 'Next' : 'Check'}</Button>}
            </>}
      </Actions>
    </article>
  );
}

/** Takes focus when it appears, so Enter moves on. */
export function NextButton({ onClick, children = 'Next' }: { onClick: () => void; children?: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => { ref.current?.querySelector('button')?.focus({ preventScroll: true }); }, []);
  return <div ref={ref}><Button onClick={onClick}>{children}</Button></div>;
}

const WORD = { right: 'Right', nearly: 'Nearly', wrong: 'Not quite' } as const;

function Feedback({ exercise: e, day, verdict, given, onOverrule }: { exercise: Exercise; day: number; verdict: Verdict; given: string; onOverrule: (() => void) | undefined }) {
  const [flagged, setFlagged] = useState<'saved' | 'failed'>();
  const ref = useRef<HTMLElement>(null);
  // Braces matter: newer browsers return a promise here, which React would take for a clean-up.
  useEffect(() => { ref.current?.scrollIntoView({ block: 'nearest' }); }, []);
  const good = verdict.result !== 'wrong';
  const spoken = answerText(e);
  const typed = TYPED.includes(e.type) || e.type === 'order';
  const inSpanish = e.type !== 'translate' || e.to === 'es';
  const mayMeanTheSame = e.type === 'translate' && verdict.result === 'wrong' && given !== '' && onOverrule !== undefined;
  return (
    <section ref={ref} role="status" className={`mt-7 scroll-mb-32 border-l-4 pl-4 ${good ? 'border-good' : 'border-bad'}`}>
      <p className={`flex items-center gap-2 text-lead font-semibold ${good ? 'text-good' : 'text-bad'}`}>
        {good && <Icon name="done" className="size-6" />}{e.type === 'match' && !good ? 'All matched, with some misses' : WORD[verdict.result]}
      </p>
      {typed && verdict.result !== 'right' && (
        <p lang={inSpanish ? 'es' : undefined} className={`mt-2 text-lead ${inSpanish ? 'es text-[1.5rem]!' : ''}`}>
          {given && inSpanish ? compare(given, verdict.expected).map(({ word, ok }, i) => <span key={i}>{i > 0 && ' '}<span className={ok ? '' : 'font-bold underline decoration-2 underline-offset-4'}>{word}</span></span>) : verdict.expected}
        </p>
      )}
      {verdict.note && <p className="mt-2">{verdict.note}</p>}
      <p className="mt-2 max-w-prose">{e.why}</p>
      <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2">
        {spoken && <PlayButton src={clipUrl(day, MAIN, spoken)} text={spoken} />}
        {mayMeanTheSame && <button type="button" className="min-h-11 underline underline-offset-4" onClick={onOverrule}>My answer means the same</button>}
        {flagged
          ? <span className="text-soft">{flagged === 'saved' ? 'Noted. You can copy your reports from Settings.' : 'This browser couldn’t save your report.'}</span>
          : <button type="button" className="min-h-11 text-soft underline underline-offset-4" onClick={() => { db.flags.add({ day, key: e.id, at: Date.now(), shown: verdict.expected || e.why }).then(() => setFlagged('saved'), () => setFlagged('failed')); }}>This looks wrong</button>}
      </div>
    </section>
  );
}
