import { verbs } from '../../content/verbs.ts';
import type { Exercise } from '../content/schema.ts';
import { conjugate, conjugateReflexive, type Person } from '../language/conjugate.ts';

/** `nearly` means the right words with an accent or ñ missing. It counts as correct, and is shown. */
export type Result = 'right' | 'nearly' | 'wrong';
/** What was answered: an option's position, true or false, the number of mismatched pairs, or text. */
export type Given = number | boolean | string;

export interface Verdict {
  result: Result;
  expected: string;
  note?: string;
}

const plain = (text: string) =>
  text.normalize('NFC').toLowerCase().replace(/[’‘´`]/g, "'").replace(/[¿?¡!.,;:"“”«»()…–—-]/g, ' ').replace(/\s+/g, ' ').trim();

const spanish = (text: string) => plain(text).replaceAll("'", '');
const loose = (text: string) => spanish(text).normalize('NFD').replace(/[\u0300-\u036f]/g, '');

const NUMBERS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty'];
const SPELLINGS: Record<string, string> = { color: 'colour', colors: 'colours', favorite: 'favourite', gray: 'grey', center: 'centre', neighbor: 'neighbour', neighborhood: 'neighbourhood', theater: 'theatre', mom: 'mum', ok: 'okay', hi: 'hello' };

/** English is only the way you show understanding, so contractions, numerals and spelling variants all match. */
const english = (text: string) =>
  plain(text)
    .replace(/\bcan'?t\b|\bcannot\b/g, 'can not').replace(/\bwon't\b/g, 'will not').replace(/n't\b/g, ' not')
    .replace(/\bi'm\b/g, 'i am').replace(/'re\b/g, ' are').replace(/'ll\b/g, ' will').replace(/'ve\b/g, ' have')
    .replace(/\b(it|he|she|that|this|what|where|who|how|when|there|here|name)'s\b/g, '$1 is')
    .replace(/\b(\d+)\b/g, (n) => NUMBERS[+n] ?? n)
    .replaceAll("'", '')
    .split(' ').map((word) => SPELLINGS[word] ?? word).join(' ');

const PERSON_WORDS: Record<Person, string[]> = {
  yo: ['yo'], tu: ['tú'], vos: ['vos'], el: ['él', 'ella', 'usted'], nosotros: ['nosotros', 'nosotras'],
  vosotros: ['vosotros', 'vosotras'], ellos: ['ellos', 'ellas', 'ustedes'],
};

/** Every answer an exercise accepts, best first. */
export function acceptedAnswers(e: Exercise): string[] {
  switch (e.type) {
    case 'choice': return [e.options[e.answer]!];
    case 'truefalse': return [e.answer ? 'True' : 'False'];
    case 'match': return [];
    case 'dictation': return [e.es];
    case 'conjugate': {
      const form = (e.reflexive ? conjugateReflexive : conjugate)(verbs[e.inf]!, e.tense, e.person);
      return [form, ...PERSON_WORDS[e.person].map((who) => `${who} ${form}`)];
    }
    default: return e.accepted;
  }
}

function closest(given: string, accepted: string[], normal: (s: string) => string): string {
  const words = new Set(normal(given).split(' '));
  const score = (text: string) => {
    const own = normal(text).split(' ');
    return own.filter((word) => words.has(word)).length / Math.max(own.length, words.size);
  };
  return accepted.reduce((best, text) => (score(text) > score(best) ? text : best));
}

export function check(e: Exercise, given: Given): Verdict {
  if (e.type === 'match') return { result: given === 0 ? 'right' : given === 1 ? 'nearly' : 'wrong', expected: '' };
  const accepted = acceptedAnswers(e);
  if (e.type === 'choice') {
    const why = e.whyWrong?.[e.options[given as number] ?? ''];
    return { result: given === e.answer ? 'right' : 'wrong', expected: accepted[0]!, ...(why ? { note: why } : {}) };
  }
  if (e.type === 'truefalse') return { result: given === e.answer ? 'right' : 'wrong', expected: accepted[0]! };

  const text = String(given);
  const normal = e.type === 'translate' && e.to === 'en' ? english : spanish;
  const exact = accepted.find((answer) => normal(answer) === normal(text));
  if (exact) return { result: 'right', expected: exact };
  if (normal === spanish && loose(text)) {
    const near = accepted.find((answer) => loose(answer) === loose(text));
    if (near) {
      const enye = [...spanish(near)].filter((c) => c === 'ñ').length !== [...spanish(text)].filter((c) => c === 'ñ').length;
      return { result: 'nearly', expected: near, note: enye ? 'ñ is a letter of its own, not an n with decoration.' : 'Right words. Check the accent marks.' };
    }
  }
  const why = e.type === 'gap' ? Object.entries(e.whyWrong ?? {}).find(([wrong]) => spanish(wrong) === spanish(text))?.[1] : undefined;
  return { result: 'wrong', expected: closest(text, accepted, normal), ...(why ? { note: why } : {}) };
}

/** The expected answer word by word, marking what the given one missed. */
export function compare(given: string, expected: string): { word: string; ok: boolean }[] {
  const want = expected.split(/\s+/);
  const a = want.map(spanish), b = given.split(/\s+/).map(spanish);
  const common = Array.from({ length: a.length + 1 }, () => new Array<number>(b.length + 1).fill(0));
  for (let i = a.length - 1; i >= 0; i--) for (let j = b.length - 1; j >= 0; j--) common[i]![j] = a[i] === b[j] ? common[i + 1]![j + 1]! + 1 : Math.max(common[i + 1]![j]!, common[i]![j + 1]!);
  const marks: boolean[] = [];
  for (let i = 0, j = 0; i < a.length;) {
    if (j < b.length && a[i] === b[j]) { marks.push(true); i++; j++; }
    else if (j < b.length && common[i]![j + 1]! >= common[i + 1]![j]!) j++;
    else { marks.push(false); i++; }
  }
  return want.map((word, i) => ({ word, ok: marks[i]! }));
}
