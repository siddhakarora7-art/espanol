import type { DayLesson } from '../../src/content/schema.ts';
import type { Syllabus, SyllabusDay } from '../../src/content/syllabus-types.ts';
import { parseWords } from '../../src/content/words.ts';

const base = {
  phase: 1, unit: 1, kind: 'lesson', cefr: 'A1', topic: 'home',
  title: { es: 'La casa', en: 'The house' },
  objectives: [
    { skill: 'vocabulary', text: 'Name things' },
    { skill: 'grammar', text: 'Use articles' },
    { skill: 'speaking', text: 'Say what you have' },
  ],
  sound: 's', listening: 'l', speaking: 'sp', reading: 'r', writing: 'w', realLife: 'rl',
} satisfies Partial<SyllabusDay>;

export const syllabus: Syllabus = {
  units: [{ unit: 1, phase: 1, title: { es: 'Uno', en: 'One' } }],
  concepts: {
    articles: {
      id: 'articles', name: 'Articles', area: 'grammar', cefr: 'A1',
      forms: ['el', 'la', 'los', 'las', 'un', 'una', 'y', 'en', 'de', 'yo'],
    },
    'present-regular': {
      id: 'present-regular', name: 'Present', area: 'grammar', cefr: 'A1', tenses: ['present'],
    },
    preterite: { id: 'preterite', name: 'Preterite', area: 'grammar', cefr: 'A2', tenses: ['preterite'] },
  },
  days: [
    {
      ...base, day: 1, introduces: ['articles', 'present-regular'], revisits: [],
      words: parseWords(
        'la mesa=table; el libro=book; la luz=light; comprar=to buy; rojo=red:adj; '
        + 'la casa=house; el lápiz=pencil; leer=to read; grande=big:adj; '
        + 'hoy=today:adv; por favor=please:phrase; la ventana=window', 'home'),
    },
    {
      ...base, day: 2, introduces: ['preterite'], revisits: ['articles'],
      words: parseWords('el jardín=garden', 'home'),
    },
  ],
};

const EXAMPLES: Record<string, string> = {
  'la mesa': 'La mesa roja.', 'el libro': 'Leo un libro.', 'la luz': 'Las luces.',
  comprar: 'Compro una mesa.', rojo: 'La casa roja.', 'la casa': 'Una casa grande.',
  'el lápiz': 'Compro lápices.', leer: 'Leo hoy.', grande: 'Las casas grandes.',
  hoy: 'Hoy compro un libro.', 'por favor': 'Un libro, por favor.', 'la ventana': 'La ventana.',
};

/** A small but complete lesson that passes every check. */
export function validLesson(): DayLesson {
  let n = 0;
  const choice = () => ({
    type: 'choice' as const, id: `x${++n}`, prompt: 'Pick', options: ['la', 'el'], answer: 0, why: 'Because',
  });
  const many = (count: number) => Array.from({ length: count }, choice);
  return {
    day: 1,
    welcome: 'Welcome',
    vocabulary: {
      items: Object.entries(EXAMPLES).map(([word, es]) => ({
        word, example: { es, en: 'x' }, say: 'Listen to the vowel',
      })),
      practice: many(4),
    },
    grammar: {
      title: 'Articles', explanation: ['a', 'b'], rules: ['a', 'b'],
      tables: [{ caption: 'Present', conjugation: { verbs: ['comprar'], tense: 'present' } }],
      examples: Array.from({ length: 4 }, () => ({ es: 'La mesa.', en: 'The table.' })),
      mistakes: [{ wrong: 'a', right: 'b', why: 'c' }, { wrong: 'd', right: 'e', why: 'f' }],
      practice: [
        ...many(4),
        {
          type: 'gap', id: 'g1', sentence: 'Yo ___ un libro.', en: 'I buy a book.',
          accepted: ['compro'], verb: { inf: 'comprar', tense: 'present', person: 'yo' }, why: 'yo → -o',
        },
        {
          type: 'order', id: 'g2', en: 'I read a book.', words: ['un', 'leo', 'libro'],
          accepted: ['Leo un libro.'], why: 'Verb first',
        },
      ],
    },
    listening: {
      title: 'Home', setting: 'At home', cast: { Ana: 'mx-a' },
      lines: Array.from({ length: 4 }, () => ({ who: 'Ana', es: 'Compro una mesa.', en: 'x' })),
      questions: many(4),
    },
    speaking: {
      focus: { title: 'Vowels', explanation: ['Short and pure'] },
      drills: Array.from({ length: 5 }, () => ({ es: 'La mesa.', en: 'The table.' })),
      respond: Array.from({ length: 2 }, () => ({ prompt: 'Say it', model: { es: 'Leo.', en: 'I read.' } })),
      selfCheck: ['a', 'b'],
    },
    reading: {
      title: 'Mi casa', kind: 'note',
      paragraphs: [{ es: 'Ana compra una casa grande y lee en el jardín.', en: 'x' }],
      glosses: { jardín: 'garden' },
      questions: many(4),
    },
    writing: {
      practice: many(4),
      task: { prompt: 'Write', minWords: 10, checklist: ['a', 'b', 'c'], model: { es: 'Leo.', en: 'x' } },
    },
    quiz: many(6),
    realLife: { task: 'Do', phrases: [{ es: 'Hoy.', en: 'x' }, { es: 'Por favor.', en: 'x' }] },
  };
}
