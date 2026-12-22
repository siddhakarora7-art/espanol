import type { DayLesson, Exercise } from '../content/schema.ts';
import type { Cefr, Skill, SyllabusDay } from '../content/syllabus-types.ts';

export const SECTIONS = ['vocabulary', 'grammar', 'listening', 'speaking', 'reading', 'writing', 'quiz'] as const;
export type Section = (typeof SECTIONS)[number];

type Page = 'welcome' | 'warmup' | 'recall' | 'explain' | 'tables' | 'examples' | 'listen' | 'transcript' | 'sound' | 'selfcheck' | 'read' | 'write' | 'results' | 'reallife' | 'finish';

/** One screen of a lesson. Ids are stable, so a saved position survives changes to the lesson. */
export type Step = { id: string; section: Section } & (
  | { kind: Page }
  | { kind: 'word' | 'drill' | 'respond'; index: number }
  | { kind: 'exercise'; exercise: Exercise }
  /** A second go at the questions this section's first pass got wrong. */
  | { kind: 'again' }
);

export function stepsOf(lesson: DayLesson, plan: SyllabusDay): Step[] {
  const steps: Step[] = [];
  const add = (section: Section, kind: Page | 'again') => steps.push({ id: kind === 'again' ? `again-${section}` : kind, section, kind });
  const each = (section: Section, kind: 'word' | 'drill' | 'respond', count: number) => {
    for (let index = 0; index < count; index++) steps.push({ id: `${kind}-${index}`, section, kind, index });
  };
  const exercises = (section: Section, list: Exercise[]) => list.forEach((exercise) => steps.push({ id: exercise.id, section, kind: 'exercise', exercise }));

  add('vocabulary', 'welcome');
  if (plan.day > 1) add('vocabulary', 'warmup');
  each('vocabulary', 'word', lesson.vocabulary.items.length);
  exercises('vocabulary', lesson.vocabulary.practice);
  add('vocabulary', 'again');
  if (lesson.vocabulary.items.length) add('vocabulary', 'recall');

  add('grammar', 'explain');
  if (lesson.grammar.tables.length) add('grammar', 'tables');
  add('grammar', 'examples');
  exercises('grammar', lesson.grammar.practice);
  add('grammar', 'again');

  add('listening', 'listen');
  exercises('listening', lesson.listening.questions);
  add('listening', 'transcript');

  add('speaking', 'sound');
  each('speaking', 'drill', lesson.speaking.drills.length);
  each('speaking', 'respond', lesson.speaking.respond.length);
  add('speaking', 'selfcheck');

  add('reading', 'read');
  exercises('reading', lesson.reading.questions);

  exercises('writing', lesson.writing.practice);
  add('writing', 'again');
  add('writing', 'write');

  exercises('quiz', lesson.quiz);
  add('quiz', plan.kind === 'lesson' ? 'again' : 'results');
  add('quiz', 'reallife');
  add('quiz', 'finish');
  return steps;
}

export interface Facts {
  skill: Skill;
  concepts: string[];
  cefr: Cefr;
  /** Whether you had to produce Spanish rather than recognise it. */
  produce: boolean;
}

/** What an answer is evidence of. */
export function factsOf(e: Exercise, section: Section, plan: SyllabusDay): Facts {
  return {
    skill: e.skill ?? (section === 'quiz' ? 'grammar' : section),
    concepts: e.concepts ?? (section === 'grammar' ? plan.introduces : []),
    cefr: e.cefr ?? plan.cefr,
    produce: ['gap', 'order', 'correct', 'dictation', 'conjugate'].includes(e.type) || (e.type === 'translate' && e.to === 'es'),
  };
}
