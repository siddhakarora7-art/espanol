import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams } from 'react-router';
import { syllabus } from '../../../content/syllabus/index.ts';
import { useJourney } from '../../app/world.ts';
import { MAIN, SECOND } from '../../content/clip-id.ts';
import type { VocabItem } from '../../content/schema.ts';
import type { SyllabusDay, Topic, Word } from '../../content/syllabus-types.ts';
import { Button, PlayButton } from '../../design/controls.tsx';
import { Syllables } from '../../design/TapText.tsx';
import { Page } from '../../design/Sky.tsx';
import { Es } from '../../design/Text.tsx';
import { pronounce } from '../../language/pronounce.ts';
import { audio, clipUrl } from '../../services/audio.ts';
import { isWritten, loadLesson } from '../../services/lessons.ts';
import { preferences } from '../../services/preferences.ts';
import { Line, SaveWord } from '../lesson/pages.tsx';

interface Card { word: Word; plan: SyllabusDay }
const CARDS: Card[] = syllabus.days.filter((d) => isWritten(d.day)).flatMap((plan) => plan.words.map((word) => ({ word, plan })));
const TOPICS = [...new Set(CARDS.map((c) => c.word.topic))];
const LATER = syllabus.days.filter((d) => !isWritten(d.day)).reduce((n, d) => n + d.words.length, 0);
const NAMES: Partial<Record<Topic, string>> = { everyday: 'Everyday', home: 'Home', time: 'Time' };
const nameOf = (topic: Topic) => NAMES[topic] ?? topic.charAt(0).toUpperCase() + topic.slice(1);

type Art = Record<string, string>;
const Picture = ({ body, className }: { body: string; className: string }) => <svg viewBox="0 0 32 32" aria-hidden="true" className={className} dangerouslySetInnerHTML={{ __html: body }} />;

export function Cards() {
  const { topic } = useParams();
  const found = useJourney();
  const [art, setArt] = useState<Art>({});
  const [open, setOpen] = useState<number>();
  useEffect(() => { let live = true; import('../../world/drawn/art-1.json').then((m) => { if (live) setArt(m.default); }, () => { /* The cards work without pictures. */ }); return () => { live = false; }; }, []);
  const collected = found?.journey.collected ?? new Set<string>();
  const here = topic === 'collected' ? 'collected' : TOPICS.find((t) => t === topic) ?? TOPICS[0]!;
  const shown = useMemo(() => CARDS.filter((c) => (here === 'collected' ? collected.has(c.word.es) : c.word.topic === here)), [here, collected.size]);
  useEffect(() => setOpen(undefined), [here]);
  return (
    <Page title="Word cards" es="Tus tarjetas">
      <div className="column safe-x pt-10 sm:pt-14">
      <p className="max-w-prose text-lead">{collected.size ? `${collected.size} of ${CARDS.length} are yours.` : `There are ${CARDS.length} to collect.`} A card becomes yours, and gets its colour, when you still know the word at least a week after you last saw it.</p>
      {LATER > 0 && <p className="mt-2 max-w-prose text-soft">{LATER} more will come with the lessons that aren’t written yet.</p>}
      <nav aria-label="Topics" className="-mx-5 mt-6 flex gap-x-1 overflow-x-auto px-5 sm:mx-0 sm:flex-wrap sm:px-0">
        {[...TOPICS, 'collected' as const].map((t) => (
          <Link key={t} to={`/world/cards/${t}`} replace aria-current={here === t ? 'page' : undefined} className={`inline-flex min-h-11 shrink-0 items-center px-3 first:pl-0 ${here === t ? 'font-semibold text-accent underline decoration-2 underline-offset-8' : 'text-soft hover:text-ink'}`}>{t === 'collected' ? 'Collected' : nameOf(t)}</Link>
        ))}
      </nav>
      {here === 'collected' && !shown.length && <p className="mt-8 max-w-prose text-lead">None yet. Learn some words, leave them alone for a week, then come back to Review.</p>}
      <ul className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
        {shown.map(({ word, plan }, i) => {
          const mine = collected.has(word.es), picture = art[word.es];
          return (
            <li key={word.es} data-phase={plan.phase}>
              <button type="button" data-sky={mine ? plan.phase : undefined} onClick={() => setOpen(i)} className={`@container relative isolate flex aspect-4/5 w-full flex-col justify-between overflow-hidden p-4 text-left ${mine ? 'rounded-card shadow-[0_18px_34px_-22px_rgb(10_20_50/.7)] transition-transform duration-500 ease-(--ease-spring) hover:-translate-y-1 active:scale-[.98]' : 'tile'}`}>
                {mine && <><img src={`${import.meta.env.BASE_URL}skies/sky-${plan.phase}.webp`} alt="" className="absolute inset-0 -z-10 size-full object-cover" /><span aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(rgb(8_18_48/.22)_30%,rgb(8_18_48/.72))]" /></>}
                {picture ? <Picture body={picture} className={`w-3/5 ${mine ? '' : 'text-soft'}`} /> : <Es className={`text-[34cqw]! leading-none font-extrabold ${mine ? 'text-[#fff]' : 'text-line'}`}><span aria-hidden="true">{word.es.replace(/^[¿¡]/, '').replace(/^(el|la|los|las) /, '').charAt(0)}</span></Es>}
                <span className="leading-tight"><Es className="block font-bold hyphens-auto">{word.es}</Es><span className={`mt-1 block text-small leading-snug ${mine ? 'text-on-field-soft' : 'text-soft'}`}>{word.en}</span><span className="sr-only">{mine ? ', collected' : ''}</span></span>
              </button>
            </li>
          );
        })}
      </ul>
      {open !== undefined && shown[open] && <Full card={shown[open]} picture={art[shown[open].word.es]} mine={collected.has(shown[open].word.es)} onClose={() => setOpen(undefined)} onStep={(by) => setOpen((open + by + shown.length) % shown.length)} />}
      </div>
    </Page>
  );
}

const PARTS: Record<Word['pos'], string> = { noun: 'noun', verb: 'verb', adj: 'adjective', adv: 'adverb', pron: 'pronoun', prep: 'preposition', conj: 'conjunction', num: 'number', interj: 'expression', phrase: 'phrase' };

function Full({ card: { word, plan }, picture, mine, onClose, onStep }: { card: Card; picture: string | undefined; mine: boolean; onClose: () => void; onStep: (by: number) => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [item, setItem] = useState<VocabItem>();
  const src = clipUrl(plan.day, MAIN, word.es);
  useEffect(() => { ref.current?.showModal(); return () => audio.stop(); }, []);
  useEffect(() => {
    let live = true;
    setItem(undefined);
    void audio.play(src, preferences.get().speed, { quiet: true, say: word.es });
    loadLesson(plan.day).then((l) => { if (live) setItem(l.vocabulary.items.find((v) => v.word === word.es)); }, () => { /* The word itself is still shown. */ });
    return () => { live = false; };
  }, [word.es]);
  const sound = pronounce(word.es);
  return (
    <dialog ref={ref} aria-labelledby="card" data-phase={plan.phase} onClose={onClose} onClick={(e) => { if (e.target === ref.current) ref.current?.close(); }} className="m-auto max-h-[calc(100dvh-1.5rem)] w-[min(44rem,calc(100vw-1.5rem))] overflow-y-auto rounded-control bg-ground text-ink backdrop:bg-[#000a]">
      <div className={`flex min-h-44 items-end justify-between gap-6 p-6 sm:p-8 ${mine ? 'bg-field text-on-field' : 'bg-raised'}`}>
        <h2 id="card" lang="es" className="es text-[clamp(2.25rem,9vw,4.25rem)]! leading-none font-extrabold text-balance">{word.es}</h2>
        {picture && <Picture body={picture} className="size-28 shrink-0 sm:size-40" />}
      </div>
      <div className="p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
          <p className="text-title">{word.en}<span className="block text-body text-soft">{PARTS[word.pos]}, from Day {plan.day}</span></p>
          <div className="pt-2"><SaveWord word={word.es} day={plan.day} /></div>
        </div>
        <div className="mt-4 flex items-center gap-4"><PlayButton src={src} text={word.es} /><p className="leading-snug"><Syllables text={word.es} /><span className="block font-ipa text-soft">/{sound.ipa}/</span></p></div>
        {item && <><p className="mt-4 max-w-prose">{item.say}</p><div className="panel mt-5 px-4 py-4"><Line src={clipUrl(plan.day, SECOND, item.example.es)} es={item.example.es} en={item.example.en} /></div></>}
        <p className="mt-5 text-soft">{mine ? 'Collected: you knew this after a week or more.' : 'Not collected yet.'}</p>
        <div className="mt-6 flex flex-wrap justify-between gap-3">
          <div className="flex gap-3"><Button look="quiet" onClick={() => onStep(-1)}>Previous</Button><Button look="quiet" onClick={() => onStep(1)}>Next</Button></div>
          <Button onClick={() => ref.current?.close()}>Close</Button>
        </div>
      </div>
    </dialog>
  );
}
