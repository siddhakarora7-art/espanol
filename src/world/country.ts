import type { Bilingual } from '../content/syllabus-types.ts';
import type { Voice } from '../content/clip-id.ts';
import { shuffle } from '../content/hash.ts';

/** One place on the map: how people there really talk, and a little about them. */
export interface Country {
  id: string;
  /** Its number in the map data. */
  iso: string;
  name: Bilingual;
  capital: string;
  /** Longitude and latitude of the capital. */
  at: [number, number];
  /** The checkpoint that opens it. */
  day: number;
  /** Ten countries have a longer page. */
  full: boolean;
  voice: Voice;
  intro: string;
  words: { es: string; en: string; example: Bilingual; note?: string }[];
  sounds: { title: string; text: string; heard: { es: string; usual: string; here: string }[] }[];
  culture: { title: string; text: string }[];
  challenge: { id: string; question: string; options: string[]; answer: number; why: string }[];
}

type Info = Pick<Country, 'id' | 'iso' | 'capital' | 'at' | 'day' | 'full'> & { name: string; voice?: Voice };

/**
 * Reads a country.
 *   (first line)                        the introduction
 *   word = meaning :: es | en :: note   a regional word with an example
 *   ~ Title: text                       about its sounds
 *   / word: usual > here                how a word sounds, in IPA
 *   # Title: text                       about the place
 *   ? question = right / wrong / wrong // why      the challenge
 */
export function country(info: Info, text: string): Country {
  const [first, ...lines] = text.split('\n').map((l) => l.trim()).filter(Boolean);
  const [es, en] = info.name.split(' | ');
  const place: Country = { voice: 'mx-b', ...info, name: { es: es!, en: en! }, intro: first!, words: [], sounds: [], culture: [], challenge: [] };
  const titled = (line: string) => { const [, title, body] = line.match(/^. ([^:]+): (.+)$/)!; return { title: title!, text: body! }; };
  for (const line of lines) {
    if (line.startsWith('~')) place.sounds.push({ ...titled(line), heard: [] });
    else if (line.startsWith('/')) { const [, word, usual, here] = line.match(/^\/ (.+?): (.+?) > (.+)$/)!; place.sounds.at(-1)!.heard.push({ es: word!, usual: usual!, here: here! }); }
    else if (line.startsWith('#')) place.culture.push(titled(line));
    else if (line.startsWith('?')) {
      const [, question, answers, why] = line.match(/^\? (.+?) = (.+?) \/\/ (.+)$/)!;
      const all = answers!.split(' / ');
      const id = `${info.id}-${place.challenge.length}`;
      const options = shuffle(all, id);
      place.challenge.push({ id, question: question!, options, answer: options.indexOf(all[0]!), why: why! });
    } else {
      const [word, example, note] = line.split(' :: ');
      const [w, meaning] = word!.split(' = '), [a, b] = example!.split(' | ');
      place.words.push({ es: w!, en: meaning!, example: { es: a!, en: b! }, ...(note ? { note } : {}) });
    }
  }
  return place;
}
