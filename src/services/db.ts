import Dexie, { type EntityTable } from 'dexie';
import type { LessonProgress } from '../engine/course.ts';

/** Everything you do is kept here, in this browser. Later stages add tables with a new version number. */
export const db = new Dexie('espanol') as Dexie & {
  lessonProgress: EntityTable<LessonProgress, 'day'>;
};

db.version(1).stores({ lessonProgress: 'day' });
