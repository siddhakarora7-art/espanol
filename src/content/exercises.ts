import type { DayLesson, Exercise } from './schema.ts';

/** Every exercise in a lesson, with the block it belongs to. */
export function exercisesOf(lesson: DayLesson): { block: string; exercise: Exercise }[] {
  const blocks = {
    vocabulary: lesson.vocabulary.practice,
    grammar: lesson.grammar.practice,
    listening: lesson.listening.questions,
    reading: lesson.reading.questions,
    writing: lesson.writing.practice,
    quiz: lesson.quiz,
  };
  return Object.entries(blocks).flatMap(([block, list]) =>
    list.map((exercise) => ({ block, exercise })));
}
