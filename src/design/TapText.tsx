import { Fragment, useState, type KeyboardEvent } from 'react';
import { usePreferences, useVoices } from '../app/hooks.ts';
import { MAIN } from '../content/clip-id.ts';
import { courseWord, lookUp } from '../engine/language.ts';
import { pronounce } from '../language/pronounce.ts';
import { audio, clipUrl } from '../services/audio.ts';
import { isWritten } from '../services/lessons.ts';
import { speech } from '../services/speech.ts';
import { Icon } from './Icon.tsx';

/** "cuar·to", with the stressed syllable in bold. */
export function Syllables({ text }: { text: string }) {
  const { syllables, stress } = pronounce(text);
  return (
    <span lang="es" className="es">
      {syllables.map((word, w) => (
        <span key={w}>{w > 0 && ' '}{word.map((s, i) => <span key={i}>{i > 0 && '·'}<span className={stress[w]!.includes(i) && word.length > 1 ? 'font-extrabold underline decoration-2 underline-offset-4' : ''}>{s}</span></span>)}</span>
      ))}
    </span>
  );
}

/** Spanish you can take apart: tap any word for its meaning and its sound. */
export function TapText({ es, glosses = {}, className = '' }: { es: string; glosses?: Record<string, string> | undefined; className?: string }) {
  const [open, setOpen] = useState<number>();
  // Odd parts are words. Each space-separated chunk stays whole, so ¿ and ¡ never sit alone at the end of a line.
  const parts = es.split(/(\p{L}+)/u);
  const words = parts.flatMap((_, i) => (i % 2 ? [i] : []));
  const chunks: { part: string; i: number }[][] = [[]];
  parts.forEach((part, i) => part.split(/(\s+)/).forEach((piece) => { if (/^\s+$/.test(piece)) chunks.push([]); else if (piece) chunks.at(-1)!.push({ part: piece, i }); }));
  // One stop on the Tab key for the whole sentence, then arrow keys from word to word.
  const move = (e: KeyboardEvent<HTMLElement>, i: number) => {
    const step = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    e.currentTarget.closest('[data-tap]')!.querySelectorAll('button')[words.indexOf(i) + step]?.focus();
  };
  return (
    <span className="block">
      <span data-tap lang="es" className={`es ${className}`}>
        {chunks.map((chunk, c) => <Fragment key={c}>{c > 0 && ' '}<span className="whitespace-nowrap">{chunk.map(({ part, i }) => i % 2 === 0 ? part : (
          <button
            key={i} type="button" tabIndex={i === words[0] ? 0 : -1} aria-expanded={open === i} onKeyDown={(e) => move(e, i)} onClick={() => setOpen(open === i ? undefined : i)}
            className={`rounded-[2px] decoration-soft decoration-dotted underline-offset-4 hover:underline ${open === i ? 'bg-accent text-ground' : ''}`}
          >{part}</button>
        ))}</span></Fragment>)}
      </span>
      {open !== undefined && <WordNote key={open} word={parts[open]!} glosses={glosses} />}
    </span>
  );
}

function WordNote({ word, glosses }: { word: string; glosses: Record<string, string> }) {
  const voices = useVoices();
  const { speed } = usePreferences();
  const key = word.toLowerCase();
  const found = lookUp(word);
  const own = Object.entries(glosses).find(([w]) => w.toLowerCase() === key)?.[1];
  const meaning = own ?? found?.en;
  const day = courseWord(key)?.plan.day;
  const recorded = day !== undefined && isWritten(day);
  const play = () => (recorded ? void audio.play(clipUrl(day, MAIN, key), speed) : speech.say(word));
  return (
    <span role="status" className="mt-2 mb-1 flex items-center gap-3 border-l-4 border-accent bg-raised py-2 pr-3 pl-3 font-en text-body font-normal text-ink">
      {(recorded || voices.length > 0) && (
        <button type="button" onClick={play} className="grid size-10 shrink-0 place-items-center rounded-control border border-soft hover:bg-line">
          <Icon name="play" className="size-4" /><span className="sr-only">Play <span lang="es">{word}</span></span>
        </button>
      )}
      <span>
        <span className="block"><Syllables text={word} />{meaning && <>: {meaning}</>}{!own && found?.es && found.es.toLowerCase().replace(/^(el|la|los|las) /, '') !== key && <span className="text-soft"> (from <span lang="es" className="es">{found.es}</span>)</span>}</span>
        <span className="block text-small text-soft"><span className="font-ipa">/{pronounce(word).ipa}/</span> {pronounce(word).respelling}{!recorded && !voices.length && '. This device has no Spanish voice to read it aloud.'}</span>
      </span>
    </span>
  );
}
