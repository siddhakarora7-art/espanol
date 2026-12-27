import Dexie, { type EntityTable, type Transaction } from 'dexie';
import type { LessonProgress } from '../engine/course.ts';
import type { ReviewCard } from '../engine/memory.ts';
import type { Attempt } from '../engine/skills.ts';
import type { Assessment, Spoken, StudyTime, Writing } from '../engine/summary.ts';
import type { TalkResult } from '../world/journey.ts';

/** A clip of your voice. Kept as bytes, which every browser stores reliably. */
export interface Recording { key: string; day: number; es: string; at: number; type: string; seconds: number; bytes: ArrayBuffer }
export interface Note { day: number; text: string; updatedAt: number }
export interface SavedWord { word: string; day: number; at: number }
/** "This looks wrong" reports. They stay on this device until you copy them. */
export interface Flag { id?: number; day: number; key: string; at: number; shown: string }

/** All your learning, as plain rows. Without `recordings`, nothing is being said about them. */
export interface Rows {
  lessonProgress: LessonProgress[]; attempts: Attempt[]; cards: ReviewCard[]; assessments: Assessment[]; writings: Writing[];
  spoken: Spoken[]; studyTime: StudyTime[]; notes: Note[]; savedWords: SavedWord[]; flags: Flag[]; talks: TalkResult[];
  recordings?: Recording[];
}
/** A copy taken just before your saved learning was changed all at once. */
/** Taken by an older version, it may lack the newest tables. */
export interface RestorePoint { id?: number; at: number; before: 'restore' | 'undo' | 'update'; rows: Rows }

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
  talks: EntityTable<TalkResult, 'id'>;
  restorePoints: EntityTable<RestorePoint, 'id'>;
};

/** Every table a backup holds, apart from the recordings, which are optional. */
export const TABLES = ['lessonProgress', 'attempts', 'cards', 'assessments', 'writings', 'spoken', 'studyTime', 'notes', 'savedWords', 'flags', 'talks'] as const satisfies readonly (keyof Rows)[];
const KEEP = 3;

/** Reads everything within one transaction, so the parts always belong together. */
export async function readRows(tx: Transaction, withRecordings: boolean): Promise<Rows> {
  const names = withRecordings ? [...TABLES, 'recordings'] : TABLES;
  // While an older database is being updated, its newest tables may not be there yet.
  const has = tx.idbtrans.objectStoreNames;
  return Object.fromEntries(await Promise.all(names.map(async (name) => [name, has.contains(name) ? await tx.table(name).toArray() : []]))) as unknown as Rows;
}

/** Keeps a copy of everything as it is now, and lets go of all but the latest few. */
export async function addRestorePoint(tx: Transaction, before: RestorePoint['before'], withRecordings: boolean) {
  const rows = await readRows(tx, withRecordings);
  if (!TABLES.some((name) => rows[name].length)) return;
  const table = tx.table('restorePoints');
  await table.add({ at: Date.now(), before, rows });
  await table.bulkDelete((await table.toCollection().primaryKeys()).slice(0, -KEEP));
}

db.version(1).stores({ lessonProgress: 'day' });
db.version(2).stores({
  attempts: '++id, at, day', cards: 'id, due', assessments: '++id, day', writings: 'day', recordings: 'key, at',
  spoken: '++id, day', studyTime: 'date', notes: 'day', savedWords: 'word', flags: '++id',
});
// Any later version that changes saved learning should also begin by adding a restore point.
db.version(3).stores({ restorePoints: '++id' }).upgrade((tx) => addRestorePoint(tx, 'update', false));
db.version(4).stores({ talks: '++id, talk' }).upgrade((tx) => addRestorePoint(tx, 'update', false));
