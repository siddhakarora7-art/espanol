import type { DayLesson } from '../content/schema.ts';

const files = import.meta.glob<{ lesson: DayLesson }>('../../content/days/day-*.ts');
const fileOf = (day: number) => `../../content/days/day-${String(day).padStart(3, '0')}.ts`;
const loaded = new Map<number, Promise<DayLesson>>();

export const isWritten = (day: number) => fileOf(day) in files;

/** Loads one day's lesson the first time it is needed. A failed load can be tried again. */
export function loadLesson(day: number): Promise<DayLesson> {
  let lesson = loaded.get(day);
  if (!lesson) {
    lesson = files[fileOf(day)]!().then((module) => module.lesson);
    lesson.catch(() => loaded.delete(day));
    loaded.set(day, lesson);
  }
  return lesson;
}
