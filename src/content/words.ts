import { allForms, TEACHABLE, type Teachable } from '../language/conjugate.ts';
import { appendKeepingStress, stressIndex, syllabify } from '../language/syllables.ts';
import { verbs } from '../../content/verbs.ts';
import { PARTS_OF_SPEECH, type PartOfSpeech, type Topic, type Word } from './syllabus-types.ts';

const ARTICLE = /^(el|la|los|las)\s+/;
const INFINITIVE = /^[a-záéíóúüñ]*[aeií]r(se)?$/;

/**
 * Reads a compact word list: "la mesa=table; el agua (f)=water; rojo=red:adj".
 * Nouns are recognised by their article and verbs by their infinitive.
 * Everything else must name its part of speech.
 */
export function parseWords(list: string, topic: Topic): Word[] {
  return list
    .split(';')
    .map((entry) => entry.trim())
    .filter(Boolean)
    .map((entry) => {
      const [left, right] = entry.normalize('NFC').split('=').map((s) => s.trim());
      if (!left || !right) throw new Error(`Cannot read word entry: "${entry}"`);
      const tagged = right.match(/^(.*):([a-z]+)$/);
      const named = tagged && (PARTS_OF_SPEECH as readonly string[]).includes(tagged[2]!);
      const en = named ? tagged[1]!.trim() : right;
      const marked = left.match(/^(.*?)\s*\((m|f)\)$/);
      const es = marked ? marked[1]! : left;

      let pos: PartOfSpeech;
      if (named) pos = tagged[2] as PartOfSpeech;
      else if (ARTICLE.test(es)) pos = 'noun';
      else if (INFINITIVE.test(es)) pos = 'verb';
      else throw new Error(`Name the part of speech of "${es}"`);

      const word: Word = { id: es.replace(/[¿?¡!….]/g, '').replace(/[,\s]+/g, '-'), es, en, pos, topic };
      if (pos === 'noun') {
        const articles = es.split(', ').map((part) => part.match(ARTICLE)?.[1]);
        if (articles.length > 1) word.gender = 'mf';
        else if (marked) word.gender = marked[2] as 'm' | 'f';
        else word.gender = /^la/.test(articles[0] ?? '') ? 'f' : 'm';
      }
      return word;
    });
}

export function pluralize(word: string): string {
  if (/[aeiouáéóü]$/.test(word)) return `${word}s`;
  if (/[íú]$/.test(word)) return `${word}es`;
  if (word.endsWith('z')) return appendKeepingStress(`${word.slice(0, -1)}c`, 'es');
  if (word.endsWith('s')) {
    const syllables = syllabify(word);
    // lunes, crisis: no change unless the last syllable is stressed.
    if (stressIndex(syllables) !== syllables.length - 1) return word;
  }
  return appendKeepingStress(word, 'es');
}

/** Shortened forms used before a noun. */
const SHORT: Record<string, string> = {
  bueno: 'buen', malo: 'mal', grande: 'gran', primero: 'primer', tercero: 'tercer',
  alguno: 'algún', ninguno: 'ningún', uno: 'un', ciento: 'cien', santo: 'san',
  cualquiera: 'cualquier',
};

function adjectiveForms(word: string): string[] {
  const forms = [word];
  if (word.endsWith('o')) forms.push(`${word.slice(0, -1)}a`);
  else if (/(or|és|ón|án|ín|ñol)$/.test(word)) forms.push(appendKeepingStress(word, 'a'));
  const all = forms.flatMap((f) => [f, pluralize(f)]);
  if (SHORT[word]) all.push(SHORT[word]);
  return all;
}

/** Inflected forms a learner who knows this word can recognise. */
export function wordForms(word: Word, tenses: readonly Teachable[] = TEACHABLE): Set<string> {
  const forms = new Set<string>();
  for (const part of word.es.toLowerCase().split(', ')) {
    const tokens = part.replace(ARTICLE, '').match(/\p{L}+/gu) ?? [];
    tokens.forEach((token, index) => {
      forms.add(token);
      const infinitive = token.replace(/se$/, '');
      const verb = verbs[token] ?? verbs[infinitive];
      if (verb && (word.pos === 'verb' || word.pos === 'phrase')) {
        for (const form of allForms(verb, tenses)) forms.add(form);
        if (token !== infinitive) forms.add(infinitive);
      } else if (word.pos === 'noun' && index === 0) {
        forms.add(pluralize(token));
      } else if (word.pos === 'adj' || word.pos === 'pron' || word.pos === 'num') {
        for (const form of adjectiveForms(token)) forms.add(form);
      }
    });
  }
  return forms;
}

export const tokenize = (text: string): string[] =>
  text.normalize('NFC').match(/\p{L}+/gu) ?? [];

/** Whether a sentence uses the word, in any form. */
export function usesWord(sentence: string, word: Word): boolean {
  const tokens = new Set(tokenize(sentence.toLowerCase()));
  return word.es.split(', ').some((part) => {
    const needed = tokenize(part.toLowerCase().replace(ARTICLE, ''));
    return needed.every((token) => {
      const single: Word = { ...word, es: token };
      const forms = [...wordForms(single)];
      if (forms.some((form) => tokens.has(form))) return true;
      // Pronouns may be attached: levantarme, dímelo.
      return forms.some((form) => [...tokens].some((t) => stripPronouns(t).includes(form)));
    });
  });
}

const ATTACHED = /^(.{2,}?)(?:me|te|se|nos|os|le|les|lo|la|los|las)(?:lo|la|los|las)?$/;

/** The possible verb forms inside a word with pronouns attached. */
export function stripPronouns(token: string): string[] {
  const match = token.match(ATTACHED);
  if (!match) return [];
  const stem = match[1]!;
  const bare = stem.replace(/[áéíóú]/g, (c) => ({ á: 'a', é: 'e', í: 'i', ó: 'o', ú: 'u' })[c]!);
  return [stem, bare];
}
