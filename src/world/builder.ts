import { verbs } from '../../content/verbs.ts';
import type { Action } from '../../content/lab.ts';
import type { Bilingual } from '../content/syllabus-types.ts';
import { conjugate, type Person } from '../language/conjugate.ts';

/** Puts a sentence together from choices, in both languages. */

export const WHO: { person: Person; es: string; en: string; /** Said aloud only when it's needed. */ quiet: boolean }[] = [
  { person: 'yo', es: 'yo', en: 'I', quiet: true }, { person: 'tu', es: 'tú', en: 'you', quiet: true }, { person: 'el', es: 'ella', en: 'she', quiet: false },
  { person: 'nosotros', es: 'nosotros', en: 'we', quiet: true }, { person: 'ellos', es: 'ustedes', en: 'you all', quiet: false },
];
export const WHEN = [{ id: 'present', es: 'todos los días', en: 'every day' }, { id: 'past', es: 'ayer', en: 'yesterday' }, { id: 'future', es: 'mañana', en: 'tomorrow' }] as const;
export const HOW = [{ id: 'yes', en: 'Statement' }, { id: 'no', en: 'Negative' }, { id: 'ask', en: 'Question' }] as const;
export type When = (typeof WHEN)[number]['id'];
export type How = (typeof HOW)[number]['id'];

export interface Part { es: string; why: string; verb?: boolean }
const capital = (s: string) => s.replace(/^([¿¡]?)(\p{L})/u, (_, mark: string, letter: string) => mark + letter.toUpperCase());

export function build(who: (typeof WHO)[number], action: Action, when: When, how: How): Bilingual & { parts: Part[] } {
  const time = WHEN.find((w) => w.id === when)!;
  const verb = when === 'future' ? `${conjugate(verbs.ir!, 'present', who.person)} a ${action.inf}` : conjugate(verbs[action.inf]!, when === 'past' ? 'preterite' : 'present', who.person);
  const parts: Part[] = [
    ...(who.quiet ? [] : [{ es: who.es, why: `Kept, because the verb alone could also mean ${who.es === 'ella' ? 'he, or usted' : 'they'}.` }]),
    ...(how === 'no' ? [{ es: 'no', why: 'Goes right in front of the verb. Nothing like “don’t” or “didn’t” is needed.' }] : []),
    {
      es: verb, verb: true,
      why: `${when === 'future' ? `Ir a and the infinitive: what’s going to happen.` : `${capital(action.inf)} in the ${when === 'past' ? 'preterite, for something finished' : 'present'}.`}${who.quiet ? ` The ending already says ${who.es}, so the word is left out.` : ''}`,
    },
    { es: action.rest, why: 'What comes after the verb stays put, whatever else you change.' },
    { es: time.es, why: 'The time can also go at the very beginning.' },
  ];
  const sentence = parts.map((p) => p.es).join(' ');

  const third = who.person === 'el';
  const rest = `${action.restEn} ${time.en}`;
  const be = who.person === 'yo' ? 'am' : third ? 'is' : 'are';
  const aux = when === 'past' ? 'did' : third ? 'does' : 'do';
  const en = when === 'future'
    ? how === 'ask' ? `${be} ${who.en} going to ${action.base} ${rest}` : `${who.en} ${be} ${how === 'no' ? 'not ' : ''}going to ${action.base} ${rest}`
    : how === 'ask' ? `${aux} ${who.en} ${action.base} ${rest}`
      : how === 'no' ? `${who.en} ${aux}n’t ${action.base} ${rest}`
        : `${who.en} ${when === 'past' ? action.past : third ? action.s : action.base} ${rest}`;
  return how === 'ask' ? { es: capital(`¿${sentence}?`), en: `${capital(en)}?`, parts } : { es: `${capital(sentence)}.`, en: `${capital(en)}.`, parts };
}
