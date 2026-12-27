import { z } from 'zod';
import { CEFR, SKILLS } from '../content/syllabus-types.ts';
import { COURSE_DAYS } from '../engine/course.ts';
import { TABLES, type Recording, type Rows } from './db.ts';
import { MOTIONS, SPEEDS, THEMES, type Preferences } from './preferences.ts';

/** The shape of a backup file, and how one is written and read. Nothing here touches what is saved. */

/** Raise this only if older versions of the app could misread the file. */
export const FORMAT = 1;

export type Look = Pick<Preferences, 'theme' | 'speed' | 'motion'>;
export interface Backup { savedAt: number; rows: Rows; look?: Look; /** Entries that made no sense and were left out. */ skipped: number }

export class BackupError extends Error {
  readonly problem: 'not-a-backup' | 'damaged' | 'newer';
  constructor(problem: BackupError['problem']) {
    super(problem);
    this.problem = problem;
  }
}

const time = z.number().nonnegative();
const count = z.number().nonnegative();
const day = z.number().int().min(1).max(COURSE_DAYS);
const ticks = z.array(z.number().int().nonnegative());
const score = z.object({ skill: z.enum(SKILLS), right: count, of: count });

const row = {
  lessonProgress: z.object({ day, startedAt: time, completedAt: time.optional(), step: z.string(), skippedAt: time.optional(), quizAt: time.optional(), ticked: ticks.optional(), activeSeconds: count }),
  attempts: z.object({
    id: z.number().optional(), at: time, day, key: z.string(), sitting: z.enum(['lesson', 'again', 'review', 'assessment', 'explore']), skill: z.enum(SKILLS), concepts: z.array(z.string()),
    cefr: z.enum(CEFR), produce: z.boolean(), result: z.enum(['right', 'nearly', 'wrong']), given: z.string().optional(), overruled: z.boolean().optional(),
  }),
  cards: z.object({
    id: z.string(), kind: z.enum(['word', 'concept']), ref: z.string(), mode: z.enum(['recognise', 'produce']), addedAt: time, due: time, lastReview: time.optional(),
    stability: count, difficulty: count, scheduledDays: count, reps: count, lapses: count, state: z.number().int().min(0).max(3), learningSteps: count,
    goodDays: count, lastGoodOn: z.string().optional(), learnedAt: time.optional(), longestGap: count,
  }),
  assessments: z.object({ id: z.number().optional(), day, at: time, scores: z.array(score) }),
  writings: z.object({ day, text: z.string(), ticked: ticks, updatedAt: time }),
  spoken: z.object({ id: z.number().optional(), at: time, day, key: z.string(), rating: z.enum(['unclear', 'close', 'clear']) }),
  studyTime: z.object({ date: z.string().regex(/^\d{4}-\d\d-\d\d$/), seconds: count }),
  notes: z.object({ day, text: z.string(), updatedAt: time }),
  savedWords: z.object({ word: z.string().min(1), day, at: time }),
  flags: z.object({ id: z.number().optional(), day, key: z.string(), at: time, shown: z.string() }),
  talks: z.object({ id: z.number().optional(), at: time, talk: z.string(), ending: z.string(), hints: count, replies: count, polite: z.number(), clear: z.number() }),
} satisfies { [T in (typeof TABLES)[number]]: z.ZodType<Rows[T][number]> };

const recording = z.object({ key: z.string(), day, es: z.string(), at: time, type: z.string().regex(/^audio\//), seconds: count, bytes: z.string().transform(fromBase64) }) satisfies z.ZodType<Recording, unknown>;

const envelope = z.object({
  app: z.literal('espanol'), format: z.number(), savedAt: z.string(),
  look: z.object({ theme: z.enum(THEMES), speed: z.literal([...SPEEDS]), motion: z.enum(MOTIONS) }).optional().catch(undefined),
  rows: z.record(z.string(), z.array(z.unknown())),
});

function toBase64(bytes: ArrayBuffer): string {
  const all = new Uint8Array(bytes);
  let text = '';
  for (let i = 0; i < all.length; i += 0x8000) text += String.fromCharCode(...all.subarray(i, i + 0x8000));
  return btoa(text);
}

function fromBase64(text: string): ArrayBuffer {
  return Uint8Array.from(atob(text), (c) => c.charCodeAt(0)).buffer;
}

export const writeBackup = (rows: Rows, look: Look, savedAt: number): string => JSON.stringify({
  app: 'espanol', format: FORMAT, savedAt: new Date(savedAt).toISOString(), look,
  rows: { ...rows, ...(rows.recordings && { recordings: rows.recordings.map((r) => ({ ...r, bytes: toBase64(r.bytes) })) }) },
});

/** Reads a backup, or says what is wrong with it. One bad entry never costs you the rest. */
export function readBackup(text: string): Backup {
  let raw: unknown;
  try { raw = JSON.parse(text); } catch { throw new BackupError(text.includes('"app":"espanol"') ? 'damaged' : 'not-a-backup'); }
  if (!raw || typeof raw !== 'object' || (raw as { app?: unknown }).app !== 'espanol') throw new BackupError('not-a-backup');
  const file = envelope.safeParse(raw);
  if (!file.success) throw new BackupError('damaged');
  if (file.data.format > FORMAT) throw new BackupError('newer');
  const savedAt = Date.parse(file.data.savedAt);
  if (Number.isNaN(savedAt)) throw new BackupError('damaged');
  let kept = 0, skipped = 0;
  const readAll = <T>(schema: z.ZodType<T>, rows: unknown[] = []): T[] => rows.flatMap((r) => {
    const result = safely(schema, r);
    if (result === undefined) { skipped++; return []; }
    kept++;
    return [result];
  });
  const { recordings } = file.data.rows;
  const rows = {
    ...Object.fromEntries(TABLES.map((name) => [name, readAll<object>(row[name], file.data.rows[name])])),
    ...(recordings && { recordings: readAll<object>(recording, recordings) }),
  } as unknown as Rows;
  if (skipped && !kept) throw new BackupError('damaged');
  return { savedAt, rows, skipped, ...(file.data.look && { look: file.data.look }) };
}

function safely<T>(schema: z.ZodType<T>, value: unknown): T | undefined {
  // Undecodable audio throws rather than failing the check.
  try { return schema.safeParse(value).data; } catch { return undefined; }
}
