import type { Bilingual } from '../src/content/syllabus-types.ts';

/** What the grammar lab plays with. */

export interface Pair { word: string; ser: Bilingual; estar: Bilingual }
export interface Gap extends Bilingual { id: string; options: [string, string]; answer: string; why: string }
/** `line` clauses paint the background and go in the imperfect. `point` clauses move the story on and go in the preterite. */
export interface Clause extends Bilingual { id: string; kind: 'line' | 'point'; line: string; point: string; why: string }
/** One sentence with its nouns, and with each of them replaced. The keys say what has become a pronoun. */
export interface PronounFrame { id: string; name: string; rule: string; none: string; thing: string; person: string; both: string; also?: { none: string; thing: string; person: string; both: string }; en: { none: string; thing: string; person: string; both: string } }
export interface Pick { id: string; en: string; options: [string, string, string]; why: string }
export interface Action { inf: string; rest: string; base: string; s: string; past: string; restEn: string }

const PAIRS: Pair[] = [
  { word: 'listo', ser: { es: 'Nico es listo.', en: 'Nico is clever.' }, estar: { es: 'Nico está listo.', en: 'Nico is ready.' } },
  { word: 'aburrido', ser: { es: 'Mi primo es aburrido.', en: 'My cousin is boring.' }, estar: { es: 'Mi primo está aburrido.', en: 'My cousin is bored.' } },
  { word: 'rico', ser: { es: 'El señor es rico.', en: 'The man is rich.' }, estar: { es: 'El pan está rico.', en: 'The bread is delicious.' } },
  { word: 'verde', ser: { es: 'El aguacate es verde.', en: 'Avocados are green.' }, estar: { es: 'El plátano está verde.', en: 'The banana isn’t ripe.' } },
  { word: 'seguro', ser: { es: 'El barrio es seguro.', en: 'The neighbourhood is safe.' }, estar: { es: 'Mateo está seguro.', en: 'Mateo is sure.' } },
];

const E: [string, string] = ['es', 'está'];
const SER_ESTAR: Gap[] = [
  { id: 'ser-0', es: 'Carmen ___ de Madrid.', en: 'Carmen is from Madrid.', options: E, answer: 'es', why: 'Where someone is from is part of who they are: ser.' },
  { id: 'ser-1', es: 'Carmen ___ en Madrid.', en: 'Carmen is in Madrid.', options: E, answer: 'está', why: 'Where someone is right now: estar.' },
  { id: 'ser-2', es: 'El café ___ caliente.', en: 'The coffee is hot.', options: E, answer: 'está', why: 'It’s a state. In ten minutes it’ll be cold.' },
  { id: 'ser-3', es: 'Rosa ___ la mamá de Lucía.', en: 'Rosa is Lucía’s mum.', options: E, answer: 'es', why: 'One noun equals another. That’s always ser.' },
  { id: 'ser-4', es: 'La mesa ___ de madera.', en: 'The table is made of wood.', options: E, answer: 'es', why: 'What something is made of: ser.' },
  { id: 'ser-5', es: 'Hoy la tienda ___ cerrada.', en: 'The shop is closed today.', options: E, answer: 'está', why: 'Someone closed it, and this is the result: estar.' },
  { id: 'ser-6', es: 'La planta ___ muerta.', en: 'The plant is dead.', options: E, answer: 'está', why: 'It won’t change back, but it’s still the result of something that happened. That’s why “permanent or temporary” is a poor rule.' },
  { id: 'ser-7', es: 'La fiesta ___ en el Café Luna.', en: 'The party is at Café Luna.', options: E, answer: 'es', why: 'The surprise: an event doesn’t sit in a place, it happens there. Events use ser.' },
];

const PAST: Clause[] = [
  { id: 'past-0', es: '___ las ocho de la mañana.', en: 'It was eight in the morning.', kind: 'line', line: 'Eran', point: 'Fueron', why: 'The time in a story is background: imperfect.' },
  { id: 'past-1', es: '___ mucho.', en: 'It was raining hard.', kind: 'line', line: 'Llovía', point: 'Llovió', why: 'The rain had already started and went on. No beginning, no end: imperfect.' },
  { id: 'past-2', es: 'Rosa ___ el café.', en: 'Rosa opened the café.', kind: 'point', line: 'abría', point: 'abrió', why: 'She did it once, and it was done: preterite.' },
  { id: 'past-3', es: 'Un señor ___.', en: 'A man came in.', kind: 'point', line: 'entraba', point: 'entró', why: 'The next thing that happened: preterite.' },
  { id: 'past-4', es: '___ un sombrero rojo.', en: 'He was wearing a red hat.', kind: 'line', line: 'Llevaba', point: 'Llevó', why: 'It describes him while the story waits: imperfect.' },
  { id: 'past-5', es: '___ un café con leche.', en: 'He ordered a coffee with milk.', kind: 'point', line: 'Pedía', point: 'Pidió', why: 'The story moves on again: preterite.' },
  { id: 'past-6', es: 'No ___ dinero.', en: 'He didn’t have any money.', kind: 'line', line: 'tenía', point: 'tuvo', why: 'A situation, not an event: imperfect.' },
  { id: 'past-7', es: 'Rosa le ___ el café.', en: 'Rosa gave him the coffee for nothing.', kind: 'point', line: 'regalaba', point: 'regaló', why: 'One generous act, finished: preterite.' },
];

const FRAMES: PronounFrame[] = [
  {
    id: 'plain', name: 'She gives', rule: 'With an ordinary verb, pronouns go in front of it.',
    none: 'Lucía le da el café a Mateo.', thing: 'Lucía se lo da a Mateo.', person: 'Lucía le da el café.', both: 'Lucía se lo da.',
    en: { none: 'Lucía gives Mateo the coffee.', thing: 'Lucía gives it to Mateo.', person: 'Lucía gives him the coffee.', both: 'Lucía gives it to him.' },
  },
  {
    id: 'going', name: 'She’s going to give', rule: 'With two verbs you may choose: in front of the first, or joined to the second. Never in between.',
    none: 'Lucía le va a dar el café a Mateo.', thing: 'Lucía se lo va a dar a Mateo.', person: 'Lucía le va a dar el café.', both: 'Lucía se lo va a dar.',
    also: { none: 'Lucía va a darle el café a Mateo.', thing: 'Lucía va a dárselo a Mateo.', person: 'Lucía va a darle el café.', both: 'Lucía va a dárselo.' },
    en: { none: 'Lucía is going to give Mateo the coffee.', thing: 'Lucía is going to give it to Mateo.', person: 'Lucía is going to give him the coffee.', both: 'Lucía is going to give it to him.' },
  },
  {
    id: 'command', name: 'Give!', rule: 'Pronouns are joined to the end of a command. The accent keeps the stress where it was: da, dáselo.',
    none: 'Dale el café a Mateo.', thing: 'Dáselo a Mateo.', person: 'Dale el café.', both: 'Dáselo.',
    en: { none: 'Give Mateo the coffee.', thing: 'Give it to Mateo.', person: 'Give him the coffee.', both: 'Give it to him.' },
  },
  {
    id: 'dont', name: 'Don’t give!', rule: 'When the command is negative, they go back in front of the verb.',
    none: 'No le des el café a Mateo.', thing: 'No se lo des a Mateo.', person: 'No le des el café.', both: 'No se lo des.',
    en: { none: 'Don’t give Mateo the coffee.', thing: 'Don’t give it to Mateo.', person: 'Don’t give him the coffee.', both: 'Don’t give it to him.' },
  },
];

/** The first option is the right one. They're shuffled when shown. */
const PRONOUNS: Pick[] = [
  { id: 'pro-0', en: 'I’ll give it to you. (the book)', options: ['Te lo doy.', 'Lo te doy.', 'Doy te lo.'], why: 'The person comes before the thing: te lo.' },
  { id: 'pro-1', en: 'I’ll give it to her. (the book)', options: ['Se lo doy.', 'Le lo doy.', 'Lo le doy.'], why: 'Le turns into se in front of lo or la. Two l’s in a row never happen.' },
  { id: 'pro-2', en: 'I’m going to see it. (the film)', options: ['La voy a ver.', 'Voy la a ver.', 'Voy a la ver.'], why: 'In front of the first verb, or joined to the second: “voy a verla” is right too.' },
  { id: 'pro-3', en: 'Tell me!', options: ['¡Dime!', '¡Me di!', '¡Me dices!'], why: 'A command takes its pronoun at the end.' },
  { id: 'pro-4', en: 'Don’t tell him!', options: ['¡No le digas!', '¡No dile!', '¡No digas le!'], why: 'A negative command puts the pronoun in front.' },
  { id: 'pro-5', en: 'He’s sending it to us. (the photo)', options: ['Nos la manda.', 'La nos manda.', 'Manda nos la.'], why: 'The person first, then the thing: nos la.' },
];

const ACTIONS: Action[] = [
  { inf: 'hablar', rest: 'español', base: 'speak', s: 'speaks', past: 'spoke', restEn: 'Spanish' },
  { inf: 'comer', rest: 'tacos', base: 'eat', s: 'eats', past: 'ate', restEn: 'tacos' },
  { inf: 'escribir', rest: 'un mensaje', base: 'write', s: 'writes', past: 'wrote', restEn: 'a message' },
  { inf: 'ir', rest: 'al mercado', base: 'go', s: 'goes', past: 'went', restEn: 'to the market' },
  { inf: 'pedir', rest: 'la cuenta', base: 'ask', s: 'asks', past: 'asked', restEn: 'for the bill' },
  { inf: 'dormir', rest: 'mucho', base: 'sleep', s: 'sleeps', past: 'slept', restEn: 'a lot' },
  { inf: 'salir', rest: 'con amigos', base: 'go', s: 'goes', past: 'went', restEn: 'out with friends' },
  { inf: 'hacer', rest: 'la comida', base: 'make', s: 'makes', past: 'made', restEn: 'the meal' },
];

export const lab = {
  pairs: PAIRS, serEstar: SER_ESTAR, past: PAST, frames: FRAMES, pronouns: PRONOUNS, actions: ACTIONS,
  /** Everything recorded for the lab. */
  spoken: (): string[] => [
    ...PAIRS.flatMap((p) => [p.ser.es, p.estar.es]),
    ...SER_ESTAR.map((g) => g.es.replace('___', g.answer)),
    ...PAST.map((c) => c.es.replace('___', c[c.kind])),
    ...FRAMES.flatMap((f) => [f, f.also].flatMap((x) => (x ? [x.none, x.thing, x.person, x.both] : []))),
    ...PRONOUNS.map((p) => p.options[0]),
  ],
};
