import { pluralize, tokenize } from '../content/words.ts';

const ARTICLES = new Set(['el', 'la', 'los', 'las', 'un', 'una', 'del']);
const plain = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

/** Whether a sentence uses a word or phrase, in the singular or plural. Only the main word has to match. */
export function appearsIn(phrase: string, sentence: string): boolean {
  const words = new Set(tokenize(sentence).map(plain));
  return phrase.split(', ').some((part) => {
    const main = tokenize(part).filter((t) => !ARTICLES.has(t.toLowerCase()));
    return main.length > 0 && main.every((t) => [t, pluralize(t), t.replace(/e?s$/, '')].some((form) => words.has(plain(form))));
  });
}
