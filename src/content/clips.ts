import { conjugate, conjugateReflexive, type Person, type Tense } from '../language/conjugate.ts';
import { verbs } from '../../content/verbs.ts';
import { exercisesOf } from './checks.ts';
import { hash } from './hash.ts';
import type { DayLesson, Exercise, VOICES } from './schema.ts';

export type Voice = (typeof VOICES)[number];
export interface Clip {
  id: string;
  text: string;
  voice: Voice;
}

/** Voices A and B, chosen by the learner. A leads; B gives a second model to listen to. */
export const MAIN: Voice = 'mx-a';
export const SECOND: Voice = 'mx-b';

const clean = (text: string) => text.normalize('NFC').replace(/\s+/g, ' ').trim();

/** The file name of a clip follows from what is said and by whom, so nothing can point at the wrong one. */
export const clipId = (voice: Voice, text: string) => hash(`${voice}|${clean(text)}`).toString(36);

export const clip = (voice: Voice, text: string): Clip => ({
  id: clipId(voice, text), text: clean(text), voice,
});

const DIGITS = ['cero', 'uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve'];

/** What the speech engine reads: closing punctuation gives single words a natural ending. */
export const spoken = (text: string) => {
  const plain = clean(text)
    .replace(/(\w+)@(\w+)\.mx\b/g, '$1 arroba $2 punto eme equis')
    .replace(/\b\d(?:[ \d]{6,})\d\b/g, (phone) => [...phone.replaceAll(' ', '')].map((d) => DIGITS[+d]).join(', '))
    .replace(/…?\s*\/\s*/g, ', ').replaceAll('…', ',').replace(/[,\s]+$/, '');
  return /[.!?]$/.test(plain) ? plain : `${plain}.`;
};

const SPOKEN_PERSON: Record<Person, string> = {
  yo: 'yo', tu: 'tú', vos: 'vos', el: 'ella', nosotros: 'nosotros', vosotros: 'vosotros', ellos: 'ellos',
};

/** One line of a conjugation table as it is read aloud: "yo hablo". */
export function personLine(inf: string, tense: Tense, person: Person, reflexive = false): string {
  const form = (reflexive ? conjugateReflexive : conjugate)(verbs[inf]!, tense, person);
  return /mperative$/.test(tense) ? form : `${SPOKEN_PERSON[person]} ${form}`;
}

/** The Spanish to play once an exercise has been answered. */
export function answerText(e: Exercise): string | undefined {
  switch (e.type) {
    case 'gap': return e.sentence.replace('___', e.accepted[0]!);
    case 'order':
    case 'correct': return e.accepted[0];
    case 'translate': return e.to === 'es' ? e.accepted[0] : e.prompt;
    case 'dictation': return e.es;
    case 'conjugate': return personLine(e.inf, e.tense, e.person, e.reflexive);
    default: return undefined;
  }
}

export const readingVoice = (day: number): Voice => (day % 2 ? SECOND : MAIN);

/** Every clip a lesson can play. */
export function clipsOf(lesson: DayLesson): Clip[] {
  const clips = new Map<string, Clip>();
  const add = (voice: Voice, text: string | undefined) => {
    if (!text) return;
    const c = clip(voice, text);
    clips.set(c.id, c);
  };

  for (const item of lesson.vocabulary.items) {
    add(MAIN, item.word);
    add(SECOND, item.example.es);
  }
  for (const example of lesson.grammar.examples) add(SECOND, example.es);
  for (const table of lesson.grammar.tables) {
    if (!('conjugation' in table)) continue;
    const { verbs: list, tense, reflexive } = table.conjugation;
    for (const inf of list) {
      for (const person of Object.keys(SPOKEN_PERSON) as Person[]) {
        if (/mperative$/.test(tense) && person === 'yo') continue;
        add(MAIN, personLine(inf, tense, person, reflexive));
      }
    }
  }
  for (const line of lesson.listening.lines) add(lesson.listening.cast[line.who]!, line.es);
  for (const drill of lesson.speaking.drills) add(MAIN, drill.es);
  for (const { model } of lesson.speaking.respond) add(SECOND, model.es);
  for (const paragraph of lesson.reading.paragraphs) add(readingVoice(lesson.day), paragraph.es);
  add(SECOND, lesson.writing.task.model.es);
  for (const phrase of lesson.realLife.phrases) add(MAIN, phrase.es);
  for (const { exercise } of exercisesOf(lesson)) {
    if ('audio' in exercise) add(SECOND, exercise.audio);
    add(MAIN, answerText(exercise));
  }
  return [...clips.values()];
}
