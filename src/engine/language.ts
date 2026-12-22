import { LITTLE_WORDS } from '../../content/little-words.ts';
import { syllabus } from '../../content/syllabus/index.ts';
import type { Word } from '../content/syllabus-types.ts';
import { stripPronouns, tokenize, wordForms } from '../content/words.ts';

const ENGLISH = new Set(('the a an is are am was were be you your he his she her it its they their we our i my me to of in on at and or but not for from with what who how when where why which this that these those do does did has have ' +
  'one two three four five six seven eight nine ten there here yes only every some any if than then about by as so very too also because all both nobody nothing someone something').split(' '));

let plainWords: Set<string> | undefined;

/** Whether a set of short texts, such as the options of one question, is in Spanish. */
export function isSpanish(texts: readonly string[]): boolean {
  const all = texts.join(' ');
  if (/[¿¡]/.test(all)) return true;
  // Names say nothing about the language around them, unless there is nothing but names.
  const words = tokenize(all);
  const lower = words.filter((t) => !/^\p{Lu}/u.test(t));
  const tokens = (lower.length ? lower : words).map((t) => t.toLowerCase());
  if (!tokens.length) return false;
  plainWords ??= new Set([...Object.keys(LITTLE_WORDS), ...syllabus.days.flatMap((d) => d.words.flatMap((w) => tokenize(w.es.toLowerCase())))]);
  const spanish = tokens.filter((t) => /[áéíóúñü]/.test(t) || (plainWords!.has(t) && !ENGLISH.has(t))).length;
  // Words such as "me", "no" and "son" exist in both. Only words that are not Spanish count against it.
  const english = tokens.filter((t) => ENGLISH.has(t) && !plainWords!.has(t)).length;
  if (!spanish && !english) return tokens.filter((t) => lookUp(t)).length > tokens.length / 2;
  return spanish > english && spanish >= tokens.length * 0.3;
}

const taught = new Map(syllabus.days.flatMap((plan) => plan.words.map((word) => [word.es, { word, plan }] as const)));
/** A course word by its exact Spanish, with the day that teaches it. */
export const courseWord = (es: string) => taught.get(es);

let dictionary: Map<string, Word> | undefined;
/** The last resort: "correo" is explained by "el correo electrónico". */
let phrases: Map<string, Word> | undefined;

/** Finds the course word behind any of its forms: "hablamos" gives "hablar". */
export function lookUp(token: string): { es?: string; en: string; word?: Word } | undefined {
  const key = token.toLowerCase();
  if (!dictionary) {
    dictionary = new Map();
    // Earlier days win, because they teach the commonest meaning. Exact words win over forms of other words.
    for (const { words } of syllabus.days) for (const word of words) for (const part of word.es.toLowerCase().split(', ')) {
      const own = tokenize(part.replace(/^(el|la|los|las|el\/la) /, ''));
      if (own.length === 1 && !dictionary.has(own[0]!)) dictionary.set(own[0]!, word);
    }
    for (const { words } of syllabus.days) for (const word of words) {
      if (tokenize(word.es.replace(/^(el|la|los|las) /, '')).length > 1 && !word.es.includes(', ')) continue;
      for (const form of wordForms(word)) if (!dictionary.has(form)) dictionary.set(form, word);
    }
  }
  if (!phrases) {
    phrases = new Map();
    for (const { words } of syllabus.days) for (const word of words) if (!word.es.includes(', ')) for (const part of tokenize(word.es.toLowerCase())) if (!phrases.has(part)) phrases.set(part, word);
  }
  if (LITTLE_WORDS[key]) return { en: LITTLE_WORDS[key] };
  const word = dictionary.get(key) ?? stripPronouns(key).map((form) => dictionary!.get(form)).find(Boolean) ?? phrases.get(key);
  return word && { es: word.es, en: word.en, word };
}
