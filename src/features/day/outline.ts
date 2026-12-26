import { syllabus } from '../../../content/syllabus/index.ts';
import type { DayKind, Skill, SyllabusDay } from '../../content/syllabus-types.ts';

export const KIND: Record<DayKind, string> = {
  lesson: 'Lesson', checkpoint: 'Checkpoint', 'phase-final': 'Phase final', final: 'Final assessment',
};

export const planOf = (day: number): SyllabusDay => syllabus.days[day - 1]!;
export const conceptName = (id: string) => syllabus.concepts[id]?.name ?? id;

export interface Block { skill: Skill; name: string; about: string[] }

/** Where the writing block sends you, and the quiz that follows it. */
const QUIZ: Record<DayKind, string> = { lesson: 'Then a short quiz', checkpoint: 'Then the checkpoint assessment', 'phase-final': 'Then the phase final', final: 'Then the final assessment' };

/** What each ten-minute block of the hour covers. */
export function hourOf(plan: SyllabusDay): Block[] {
  const taught = plan.introduces.map(conceptName);
  const again = plan.revisits.map(conceptName);
  return [
    { skill: 'vocabulary', name: 'Vocabulary', about: [plan.words.length ? `${plan.words.length} new words${plan.day > 1 ? ', after a short review' : ''}` : 'Words from earlier days'] },
    { skill: 'grammar', name: 'Grammar', about: taught.length ? taught : [`Review: ${again.slice(0, 3).join(', ')}${again.length > 3 ? ` and ${again.length - 3} more` : ''}`] },
    { skill: 'listening', name: 'Listening', about: [plan.listening] },
    { skill: 'speaking', name: 'Speaking', about: [plan.speaking] },
    { skill: 'reading', name: 'Reading', about: [plan.reading] },
    { skill: 'writing', name: 'Writing', about: [plan.writing, QUIZ[plan.kind]] },
  ];
}
