import { doneDays } from '../engine/course.ts';
import { dateKey } from '../engine/dates.ts';
import type { Backup } from './backup-file.ts';
import { addRestorePoint, db, readRows, TABLES, type RestorePoint, type Rows } from './db.ts';
import { merge, renumbered } from './merge.ts';
import { savesByShare } from './install.ts';
import { preferences } from './preferences.ts';

/** Saving everything to a file, and bringing it back. */

const everything = [...TABLES, 'recordings', 'restorePoints'];

export async function makeBackup(withRecordings: boolean): Promise<File> {
  const rows = await db.transaction('r', everything, (tx) => readRows(tx, withRecordings));
  const { writeBackup } = await import('./backup-file.ts');
  const { theme, speed, motion } = preferences.get();
  const now = Date.now();
  return new File([writeBackup(rows, { theme, speed, motion }, now)], `espanol-${dateKey(now)}.json`, { type: 'application/json' });
}

/** Hands the file to the device. `blocked` means the browser wants another tap first. */
export async function saveFile(file: File): Promise<'saved' | 'cancelled' | 'blocked'> {
  if (savesByShare() && navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file] });
    } catch (e) {
      return e instanceof DOMException && e.name === 'NotAllowedError' ? 'blocked' : 'cancelled';
    }
  } else {
    const link = document.createElement('a');
    link.href = URL.createObjectURL(file);
    link.download = file.name;
    link.click();
    // Some browsers read the file a little later.
    setTimeout(() => URL.revokeObjectURL(link.href), 60_000);
  }
  preferences.set({ backedUpAt: Date.now() });
  return 'saved';
}

export async function openBackup(file: Blob): Promise<Backup> {
  const { readBackup } = await import('./backup-file.ts');
  return readBackup(await file.text());
}

/** What a copy of your learning amounts to, for comparing two of them. */
export interface Contents { days: number; answers: number; words: number; notes: number; recordings?: number }

export const contentsOf = (rows: Rows): Contents => ({
  days: doneDays(rows.lessonProgress).size, answers: rows.attempts.length, words: new Set(rows.cards.filter((c) => c.kind === 'word').map((c) => c.ref)).size,
  notes: rows.notes.filter((n) => n.text.trim()).length + rows.writings.filter((w) => w.text.trim()).length,
  ...(rows.recordings && { recordings: rows.recordings.length }),
});

/** What is on this device now. */
export const contentsHere = (): Promise<Contents> => db.transaction('r', everything, async (tx) => ({ ...contentsOf(await readRows(tx, false)), recordings: await db.recordings.count() }));

export const isEmpty = (rows: Contents) => !rows.days && !rows.answers && !rows.words && !rows.notes && !rows.recordings;

/** Swaps in new rows, all or nothing. A restore point is added first. Recordings are left alone unless the new rows include some. */
const replaceAll = (before: RestorePoint['before'], coming: Rows, next: (now: Rows) => Rows = () => coming) =>
  db.transaction('rw', everything, async (tx) => {
    const withRecordings = coming.recordings !== undefined;
    await addRestorePoint(tx, before, withRecordings);
    const rows = next(await readRows(tx, withRecordings));
    for (const name of [...TABLES, ...(withRecordings ? ['recordings' as const] : [])]) {
      // A restore point from before this table existed says nothing about it.
      if (!rows[name]) continue;
      await tx.table(name).clear();
      // Sorted by time where there is one, so that new numbers follow the order things happened in.
      await tx.table(name).bulkPut([...rows[name]].sort((a, b) => ('at' in a && 'at' in b ? a.at - b.at : 0)));
    }
  });

export async function restore({ rows, look }: Backup, how: 'combine' | 'replace') {
  // Fresh numbers, so a lesson open in another tab can't mistake these rows for its own.
  await replaceAll('restore', rows, (now) => (how === 'combine' ? merge(now, rows) : renumbered(rows)));
  preferences.set({ welcomed: true, ...(how === 'replace' ? look : {}) });
}

export async function goBackTo(id: number) {
  const point = await db.restorePoints.get(id);
  if (point) await replaceAll('undo', point.rows);
}
