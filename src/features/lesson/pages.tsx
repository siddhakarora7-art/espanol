import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { usePreferences } from '../../app/hooks.ts';
import { MAIN, personLine, readingVoice, SECOND } from '../../content/clips.ts';
import type { DayLesson } from '../../content/schema.ts';
import type { SyllabusDay } from '../../content/syllabus-types.ts';
import { tokenize } from '../../content/words.ts';
import { Button, PlayButton } from '../../design/controls.tsx';
import { StepTitle } from '../../design/frame.tsx';
import { Icon } from '../../design/Icon.tsx';
import { Syllables, TapText } from '../../design/TapText.tsx';
import { Es } from '../../design/Text.tsx';
import { PERSON_LABELS, PERSONS } from '../../language/conjugate.ts';
import { pronounce } from '../../language/pronounce.ts';
import { audio, clipUrl } from '../../services/audio.ts';
import { db } from '../../services/db.ts';
import { meetWords, saveTicks, toggleWord } from '../../services/record.ts';

/** The pages of a lesson that explain rather than ask. Each one only shows; the player supplies the buttons. */
export interface PageProps { lesson: DayLesson; plan: SyllabusDay }

/** A Spanish line with its recording and its English. */
export function Line({ src, es, en, glosses, tap = false, children }: { src: string; es: string; en: string; glosses?: Record<string, string> | undefined; tap?: boolean; children?: ReactNode }) {
  return (
    <div className="grid grid-cols-[2.75rem_1fr] gap-x-4">
      <PlayButton src={src} text={es} />
      <div className="self-center leading-snug">
        {tap ? <TapText es={es} glosses={glosses} className="text-lead!" /> : <Es className="text-lead!">{es}</Es>}
        <p className="text-soft">{en}</p>
        {children}
      </div>
    </div>
  );
}

const Prose = ({ children }: { children: string[] }) => <div className="mt-5 max-w-prose space-y-4">{children.map((p) => <p key={p}>{p}</p>)}</div>;
const Sub = ({ children }: { children: ReactNode }) => <h2 className="mt-10 text-lead font-semibold">{children}</h2>;

export const Welcome = ({ lesson, plan }: PageProps) => (
  <>
    <StepTitle lang="es" className="font-es text-head font-extrabold">{plan.title.es}</StepTitle>
    <p className="mt-2 text-title">{plan.title.en}</p>
    <p className="mt-6 max-w-prose text-lead">{lesson.welcome}</p>
    <Sub>By the end you can</Sub>
    <ul className="mt-3 max-w-prose list-disc space-y-1.5 pl-5 marker:text-accent">{plan.objectives.map((o) => <li key={o.text}>{o.text}</li>)}</ul>
  </>
);

export function WordPage({ lesson, plan, index }: PageProps & { index: number }) {
  const item = lesson.vocabulary.items[index]!;
  const word = plan.words.find((w) => w.es === item.word)!;
  const { speed } = usePreferences();
  const src = clipUrl(plan.day, MAIN, item.word);
  const sound = pronounce(item.word);
  useEffect(() => {
    void audio.play(src, speed, { quiet: true });
    meetWords([item.word]).catch(() => { /* Reported at the top of the page. */ });
  }, [src]);
  return (
    <>
      <div className="flex items-start justify-between gap-4">
        <p className="text-soft">New word {index + 1} of {lesson.vocabulary.items.length}</p>
        <SaveWord word={item.word} day={plan.day} />
      </div>
      <StepTitle lang="es" className="mt-4 font-es text-[clamp(2.75rem,12vw,6rem)] leading-none font-extrabold text-balance">{item.word}</StepTitle>
      <p className="mt-3 text-title">{word.en}</p>
      <div className="mt-6 flex flex-wrap items-center gap-3">
        <PlayButton src={src} text={item.word} size="size-14" />
        <PlayButton src={src} text={item.word} slow size="size-14" />
        <p className="ml-1 leading-snug">
          <span className="block text-lead"><Syllables text={item.word} /></span>
          <span className="block text-soft"><span className="sr-only">Sounds like </span><span className="font-ipa">/{sound.ipa}/</span></span>
        </p>
      </div>
      <p className="mt-5 max-w-prose">{item.say}</p>
      {item.note && <p className="mt-2 max-w-prose">{item.note}</p>}
      <div className="mt-8 border-t border-line pt-5">
        <Line src={clipUrl(plan.day, SECOND, item.example.es)} es={item.example.es} en={item.example.en} tap />
      </div>
      {item.regional && (
        <dl className="mt-6 space-y-2 border-l-4 border-accent pl-4">
          {item.regional.map((r) => (
            <div key={r.region + r.es}><dt className="inline font-semibold">{r.region}: </dt><dd className="inline"><Es className="font-bold">{r.es}</Es>{r.note && ` ${r.note}`}</dd></div>
          ))}
        </dl>
      )}
    </>
  );
}

export function SaveWord({ word, day }: { word: string; day: number }) {
  const saved = useLiveQuery(() => db.savedWords.get(word).then(Boolean, () => false), [word]);
  return (
    <button
      type="button" aria-pressed={saved ?? false} onClick={() => void toggleWord(word, day).catch(() => { /* Reported at the top of the page. */ })}
      className={`-mt-2 inline-flex min-h-11 shrink-0 items-center gap-2 px-1 ${saved ? 'font-semibold text-accent' : 'text-soft hover:text-ink'}`}
    >
      <Icon name="save" className="size-5" />{saved ? 'Saved' : 'Save'}<span className="sr-only"> <span lang="es">{word}</span></span>
    </button>
  );
}

export const Explain = ({ lesson }: PageProps) => (
  <>
    <StepTitle>{lesson.grammar.title}</StepTitle>
    <Prose>{lesson.grammar.explanation}</Prose>
    <Sub>The rules</Sub>
    <ul className="mt-3 border-t border-line">{lesson.grammar.rules.map((r) => <li key={r} className="border-b border-line py-2.5">{r}</li>)}</ul>
    {lesson.grammar.regions && <><Sub>Spain and Latin America</Sub><p className="mt-3 max-w-prose">{lesson.grammar.regions}</p></>}
  </>
);

/** The day the vos forms are taught. Until then the tables leave them out. */
const VOS_FROM = 97;

export function Tables({ lesson, plan }: PageProps) {
  return (
    <>
      <StepTitle>Tables</StepTitle>
      <p className="mt-2 text-soft">Press any Spanish verb form to hear it.</p>
      {lesson.grammar.tables.map((table) => (
        <div key={table.caption} className="mt-8 overflow-x-auto" tabIndex={0} role="group" aria-label={table.caption}>
          <table className="w-full border-collapse text-left">
            <caption className="mb-3 text-left text-lead font-semibold">{table.caption}</caption>
            {'conjugation' in table
              ? (
                <>
                  <thead><tr className="border-b border-soft"><td className="py-2 pr-4" />{table.conjugation.verbs.map((v) => <th key={v} scope="col" className="py-2 pr-4 font-normal"><Es className="font-bold text-accent">{v}</Es></th>)}</tr></thead>
                  <tbody>
                    {PERSONS.filter((p) => (p !== 'vos' || plan.day >= VOS_FROM) && !(p === 'yo' && /mperative$/.test(table.conjugation.tense))).map((person) => (
                      <tr key={person} className="border-b border-line">
                        <th scope="row" className="py-1 pr-4 font-normal text-soft"><Es>{PERSON_LABELS[person]}</Es>{person === 'vosotros' && <span className="block text-small">in Spain</span>}</th>
                        {table.conjugation.verbs.map((v) => {
                          const line = personLine(v, table.conjugation.tense, person, table.conjugation.reflexive);
                          const form = /mperative$/.test(table.conjugation.tense) ? line : line.slice(line.indexOf(' ') + 1);
                          return <td key={v} className="py-1 pr-4"><Form src={clipUrl(plan.day, MAIN, line)}>{form}</Form></td>;
                        })}
                      </tr>
                    ))}
                  </tbody>
                </>
              )
              : (
                <>
                  <thead><tr className="border-b border-soft">{table.head.map((h) => <th key={h} scope="col" className="py-2 pr-4 font-semibold">{h}</th>)}</tr></thead>
                  <tbody>{table.rows.map((row, i) => <tr key={i} className="border-b border-line">{row.map((cell, j) => <td key={j} className="py-2 pr-4 align-top">{cell}</td>)}</tr>)}</tbody>
                </>
              )}
          </table>
        </div>
      ))}
    </>
  );
}

const Form = ({ src, children }: { src: string; children: string }) => (
  <button type="button" onClick={() => void audio.play(src, 1)} className="es min-h-10 text-left text-lead! hover:text-accent" lang="es">{children}</button>
);

export const Examples = ({ lesson, plan }: PageProps) => (
  <>
    <StepTitle>In use</StepTitle>
    <ul className="mt-6 space-y-4">
      {lesson.grammar.examples.map((e) => <li key={e.es}><Line src={clipUrl(plan.day, SECOND, e.es)} es={e.es} en={e.en} tap /></li>)}
    </ul>
    <Sub>Common mistakes</Sub>
    <ul className="mt-3 border-t border-line">
      {lesson.grammar.mistakes.map((m) => (
        <li key={m.wrong} className="border-b border-line py-3">
          <p><span className="sr-only">Wrong: </span><Es className="text-lead! text-bad line-through decoration-1">{m.wrong}</Es></p>
          <p><span className="sr-only">Right: </span><Es className="text-lead! font-bold text-good">{m.right}</Es></p>
          <p className="mt-1 max-w-prose text-soft">{m.why}</p>
        </li>
      ))}
    </ul>
  </>
);

export const Sound = ({ lesson }: PageProps) => (
  <>
    <StepTitle>{lesson.speaking.focus.title}</StepTitle>
    <Prose>{lesson.speaking.focus.explanation}</Prose>
    {lesson.speaking.focus.ipa && <p className="mt-6 border-l-4 border-accent pl-4 font-ipa text-lead">{lesson.speaking.focus.ipa}</p>}
    <p className="mt-6 max-w-prose text-soft">Next you say {lesson.speaking.drills.length} short lines aloud. You can record yourself and compare by ear. Recordings stay on this device.</p>
  </>
);

export function SelfCheck({ lesson, plan }: PageProps) {
  const [ticked, setTicked] = useState<number[]>([]);
  useEffect(() => { db.lessonProgress.get(plan.day).then((p) => setTicked(p?.ticked ?? []), () => { /* Starts unticked. */ }); }, [plan.day]);
  const change = (next: number[]) => { setTicked(next); saveTicks(plan.day, next).catch(() => { /* Reported at the top of the page. */ }); };
  return (
    <>
      <StepTitle>How did speaking go?</StepTitle>
      <p className="mt-2 max-w-prose text-soft">Listen back to a line or two, then tick what’s true. This is your own view. It doesn’t count towards your results.</p>
      <Checklist items={lesson.speaking.selfCheck} ticked={ticked} onChange={change} />
    </>
  );
}

export const Checklist = ({ items, ticked, onChange }: { items: string[]; ticked: number[]; onChange: (ticked: number[]) => void }) => (
  <ul className="mt-5 border-t border-line">
    {items.map((item, i) => (
      <li key={item} className="border-b border-line">
        <label className="flex min-h-13 cursor-pointer items-center gap-4 py-2.5">
          <input type="checkbox" checked={ticked.includes(i)} onChange={(e) => onChange(e.target.checked ? [...ticked, i] : ticked.filter((t) => t !== i))} className="size-5 shrink-0 accent-[var(--accent)]" />
          {item}
        </label>
      </li>
    ))}
  </ul>
);

export function Read({ lesson, plan, focus = true }: PageProps & { focus?: boolean }) {
  const { title, kind, paragraphs, glosses } = lesson.reading;
  const [english, setEnglish] = useState(false);
  const voice = readingVoice(plan.day);
  return (
    <>
      {focus && <><p className="text-soft">{kind}</p><StepTitle>{title}</StepTitle><p className="mt-2 text-soft">Read it through once before you look anything up. Then tap any word for its meaning.</p></>}
      <div className={`space-y-5 ${focus ? 'mt-7' : ''}`}>
        {paragraphs.map((p) => (
          <div key={p.es} className="grid grid-cols-[2.75rem_1fr] gap-x-4">
            <PlayButton src={clipUrl(plan.day, voice, p.es)} text={p.es} />
            <div className="max-w-prose">
              <TapText es={p.es} glosses={glosses} className="text-[1.375rem]! leading-[1.6]" />
              {english && <p className="mt-1 text-soft">{p.en}</p>}
            </div>
          </div>
        ))}
      </div>
      <Button look="quiet" className="mt-6" aria-pressed={english} onClick={() => setEnglish(!english)}>{english ? 'Hide the English' : 'Show the English'}</Button>
    </>
  );
}

export function Write({ lesson, plan }: PageProps) {
  const { prompt, minWords, checklist, model } = lesson.writing.task;
  const [text, setText] = useState<string>();
  const [ticked, setTicked] = useState<number[]>([]);
  const [shown, setShown] = useState(false);
  const [state, setState] = useState<'saved' | 'saving' | 'failed'>('saved');
  const latest = useRef<{ text: string; ticked: number[] }>(undefined);

  useEffect(() => {
    db.writings.get(plan.day).then((w) => { setText(w?.text ?? ''); setTicked(w?.ticked ?? []); }, () => { setText(''); setState('failed'); });
  }, [plan.day]);
  const save = () => {
    const next = latest.current;
    if (!next) return;
    latest.current = undefined;
    db.writings.put({ day: plan.day, ...next, updatedAt: Date.now() }).then(() => setState('saved'), () => setState('failed'));
  };
  // Saves shortly after you pause, and at once if you leave.
  useEffect(() => { const timer = setTimeout(save, 400); return () => clearTimeout(timer); });
  useEffect(() => () => save(), []);
  const change = (next: { text: string; ticked: number[] }) => { setText(next.text); setTicked(next.ticked); setState('saving'); latest.current = next; };

  const words = tokenize(text ?? '').length;
  return (
    <>
      <StepTitle>Write</StepTitle>
      <p className="mt-3 max-w-prose text-lead">{prompt}</p>
      <textarea
        value={text ?? ''} disabled={text === undefined} onChange={(e) => change({ text: e.target.value, ticked })} rows={8} lang="es" aria-label="Your text" aria-describedby="count"
        autoCorrect="off" spellCheck={false} className="es mt-6 block w-full resize-y rounded-control border border-soft bg-ground px-4 py-3 text-lead!"
      />
      <p id="count" className="mt-2 flex justify-between gap-4 text-soft">
        <span>{words} of at least {minWords} words</span>
        <span role="status">{state === 'failed' ? <span className="text-bad">Not saved. This browser is blocking storage.</span> : text ? (state === 'saving' ? 'Saving' : 'Saved') : ''}</span>
      </p>
      <Sub>Check it yourself</Sub>
      <Checklist items={checklist} ticked={ticked} onChange={(next) => change({ text: text ?? '', ticked: next })} />
      <Button look="quiet" className="mt-6" aria-expanded={shown} onClick={() => setShown(!shown)}>{shown ? 'Hide the model answer' : 'Show a model answer'}</Button>
      {shown && (
        <div className="mt-5 max-w-prose">
          <Line src={clipUrl(plan.day, SECOND, model.es)} es={model.es} en={model.en} tap />
          <p className="mt-3 text-soft">One good answer among many. Compare the structures, not the facts.</p>
        </div>
      )}
    </>
  );
}

export const RealLife = ({ lesson, plan }: PageProps) => (
  <>
    <StepTitle>Use it today</StepTitle>
    <p className="mt-3 max-w-prose text-lead">{lesson.realLife.task}</p>
    <Sub>Phrases to take with you</Sub>
    <ul className="mt-4 space-y-4">{lesson.realLife.phrases.map((p) => <li key={p.es}><Line src={clipUrl(plan.day, MAIN, p.es)} es={p.es} en={p.en} /></li>)}</ul>
  </>
);

/** Your own notes for a day. Saved as you type. */
export function Notes({ day }: { day: number }) {
  const [text, setText] = useState<string>();
  const [failed, setFailed] = useState(false);
  useEffect(() => { db.notes.get(day).then((n) => setText(n?.text ?? ''), () => { setText(''); setFailed(true); }); }, [day]);
  const change = (next: string) => {
    setText(next);
    (next.trim() ? db.notes.put({ day, text: next, updatedAt: Date.now() }) : db.notes.delete(day)).then(() => setFailed(false), () => setFailed(true));
  };
  return (
    <section aria-labelledby="notes">
      <h2 id="notes" className="text-title wide font-semibold">Your notes</h2>
      <textarea
        value={text ?? ''} disabled={text === undefined} onChange={(e) => change(e.target.value)} rows={3} aria-labelledby="notes" placeholder="Anything you want to remember about this day"
        className="mt-4 block w-full max-w-prose resize-y rounded-control border border-soft bg-ground px-4 py-3 placeholder:text-soft placeholder:opacity-100"
      />
      {failed && <p role="alert" className="mt-2 text-bad">Not saved. This browser is blocking storage.</p>}
    </section>
  );
}
