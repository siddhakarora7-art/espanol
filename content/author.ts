/**
 * Short forms for writing lessons by hand. They only build exercise data: the correct answer always
 * comes first here, and is moved to a fixed, unpredictable position for the learner.
 */
import type { Exercise, VocabItem } from '../src/content/schema.ts';
import { shuffle } from '../src/content/hash.ts';

type Of<T extends Exercise['type']> = Extract<Exercise, { type: T }>;
type Extra<T extends Exercise['type']> = Partial<
  Pick<Of<T>, Extract<keyof Of<T>, 'skill' | 'concepts' | 'cefr' | 'audio' | 'passage' | 'whyWrong' | 'hint' | 'verb'>>
>;

/** A vocabulary item: the word, an example with its meaning, and what to listen for. */
export const w = (
  word: string, es: string, en: string, say: string,
  extra: Partial<Pick<VocabItem, 'note' | 'regional' | 'art'>> = {},
): VocabItem => ({ word, example: { es, en }, say, ...extra });

export const choice = (
  id: string, prompt: string, correct: string, wrong: string[], why: string, extra: Extra<'choice'> = {},
): Exercise => {
  const options = shuffle([correct, ...wrong], id + prompt);
  return { type: 'choice', id, prompt, options, answer: options.indexOf(correct), why, ...extra };
};

export const tf = (
  id: string, statement: string, answer: boolean, why: string, extra: Extra<'truefalse'> = {},
): Exercise => ({ type: 'truefalse', id, statement, answer, why, ...extra });

export const gap = (
  id: string, sentence: string, en: string, accepted: string | string[], why: string, extra: Extra<'gap'> = {},
): Exercise => ({ type: 'gap', id, sentence, en, accepted: [accepted].flat(), why, ...extra });

/** Word ordering. The tiles come from the answer, so they always match it. */
export const order = (
  id: string, en: string, accepted: string | string[], why: string, extra: Extra<'order'> = {},
): Exercise => {
  const answers = [accepted].flat();
  const tiles = answers[0]!
    .replace(/[¿?¡!.,;:]/g, '')
    .split(/\s+/)
    .map((t, i) => (i === 0 && !/^(Mateo|Lucía|Carmen|Diego|Rosa|México|España)$/.test(t) ? t.toLowerCase() : t));
  let words = shuffle(tiles, id + en);
  if (words.join(' ') === tiles.join(' ')) words = [...words.slice(1), words[0]!];
  return { type: 'order', id, en, words, accepted: answers, why, ...extra };
};

export const toEs = (
  id: string, prompt: string, accepted: string | string[], why: string, extra: Extra<'translate'> = {},
): Exercise => ({ type: 'translate', to: 'es', id, prompt, accepted: [accepted].flat(), why, ...extra });

export const toEn = (
  id: string, prompt: string, accepted: string | string[], why: string, extra: Extra<'translate'> = {},
): Exercise => ({ type: 'translate', to: 'en', id, prompt, accepted: [accepted].flat(), why, ...extra });

/** A sentence with one mistake to repair. */
export const fix = (
  id: string, given: string, en: string, accepted: string | string[], why: string, extra: Extra<'correct'> = {},
): Exercise => ({ type: 'correct', id, given, en, accepted: [accepted].flat(), why, ...extra });

export const match = (
  id: string, prompt: string, pairs: [string, string][], why: string, extra: Extra<'match'> = {},
): Exercise => ({ type: 'match', id, prompt, pairs, why, ...extra });

export const hear = (
  id: string, es: string, en: string, why: string, extra: Extra<'dictation'> = {},
): Exercise => ({ type: 'dictation', id, es, en, why, ...extra });

export const verb = (
  id: string, inf: string, tense: Of<'conjugate'>['tense'], person: Of<'conjugate'>['person'], why: string,
  extra: Extra<'conjugate'> & { reflexive?: boolean } = {},
): Exercise => ({ type: 'conjugate', id, inf, tense, person, why, ...extra });

/** Gives every exercise in a list the same skill. */
export const as = (skill: NonNullable<Exercise['skill']>, list: Exercise[]): Exercise[] =>
  list.map((e) => ({ ...e, skill: e.skill ?? skill }));

/** "Spanish | English" */
export const b = (line: string) => {
  const [es, en] = line.split('|').map((s) => s.trim());
  if (!es || !en) throw new Error(`Expected "Spanish | English", got "${line}"`);
  return { es, en };
};

/** "Speaker: Spanish | English" */
export const say = (line: string) => {
  const [, who, rest] = line.match(/^([^:|]+):\s*(.+)$/s) ?? [];
  if (!who || !rest) throw new Error(`Expected "Speaker: Spanish | English", got "${line}"`);
  return { who, ...b(rest) };
};
