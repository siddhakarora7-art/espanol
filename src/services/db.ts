import Dexie, { type EntityTable } from 'dexie';
import type { LessonProgress } from '../engine/course.ts';
import type { ReviewCard } from '../engine/memory.ts';
import type { Attempt } from '../engine/skills.ts';
import type { Assessment, Spoken, StudyTime, Writing } from '../engine/summary.ts';

/** A clip of your voice. Kept as bytes, which every browser stores reliably. */
export interface Recording { key: string; day: number; es: string; at: number; type: string; seconds: number; bytes: ArrayBuffer }
export interface Note { day: number; text: string; updatedAt: number }
export interface SavedWord { word: string; day: number; at: number }
/** "This looks wrong" reports. They stay on this device until you copy them. */
export interface Flag { id?: number; day: number; key: string; at: number; shown: string }

/**
 * Everything you do is kept here, in this browser.
 * To change a table, add a new version below. Never edit one that has been released.
 */
export const db = new Dexie('espanol') as Dexie & {
  lessonProgress: EntityTable<LessonProgress, 'day'>;
  attempts: EntityTable<Attempt, 'id'>;
  cards: EntityTable<ReviewCard, 'id'>;
  assessments: EntityTable<Assessment, 'id'>;
  writings: EntityTable<Writing, 'day'>;
  recordings: EntityTable<Recording, 'key'>;
  spoken: EntityTable<Spoken, 'id'>;
  studyTime: EntityTable<StudyTime, 'date'>;
  notes: EntityTable<Note, 'day'>;
  savedWords: EntityTable<SavedWord, 'word'>;
  flags: EntityTable<Flag, 'id'>;
};

db.version(1).stores({ lessonProgress: 'day' });
db.version(2).stores({
  attempts: '++id, at, day', cards: 'id, due', assessments: '++id, day', writings: 'day', recordings: 'key, at',
  spoken: '++id, day', studyTime: 'date', notes: 'day', savedWords: 'word', flags: '++id',
});
