import 'fake-indexeddb/auto';
import Dexie from 'dexie';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { gap } from '../../content/author.ts';
import { syllabus } from '../../content/syllabus/index.ts';
import { check } from '../../src/engine/answers.ts';
import * as backup from '../../src/services/backup.ts';
import { BackupError, readBackup, writeBackup } from '../../src/services/backup-file.ts';
import { db, readRows, type Rows } from '../../src/services/db.ts';
import { merge } from '../../src/services/merge.ts';
import { preferences } from '../../src/services/preferences.ts';
import * as record from '../../src/services/record.ts';
import { history } from '../e2e/history.ts';

const DAY = 86_400_000;
const NOW = new Date(2026, 0, 5, 18).getTime();
const at = (days: number) => vi.setSystemTime(NOW + days * DAY);
beforeEach(() => { vi.useFakeTimers({ toFake: ['Date'] }); at(0); });
afterEach(async () => { vi.useRealTimers(); await Promise.all(db.tables.map((t) => t.clear())); });

const plan = syllabus.days[1]!;
const g = gap('g1', 'Me ___ Ana.', 'x', 'llamo', 'x', { concepts: ['naming'] });
const answer = (given: string) => record.saveAnswer(plan, 'grammar', g, check(g, given), given, 'lesson');
const everything = () => db.transaction('r', db.tables, (tx) => readRows(tx, true));
/** Row numbers belong to one database, so they are left out when two copies are compared. */
const plain = (rows: Rows) => Object.fromEntries(Object.entries(rows).map(([name, list]) => [name, (list as { id?: unknown }[]).map((r) => (typeof r.id === 'number' ? { ...r, id: 0 } : r))]));

/** One of everything the app can save, saved the way the app does it. */
async function study() {
  await record.beginDay(2);
  await answer('llamo');
  await record.overrule((await answer('yamo'))!);
  await record.meetWords(['hola', 'adiós']);
  await record.gradeCard('word:hola', 'good');
  await record.gradeConcept('naming', 1);
  await record.saveTicks(2, [0, 2]);
  await record.toggleWord('hola', 2);
  await record.addTime(600, 2);
  await db.assessments.add({ day: 5, at: Date.now(), scores: [{ skill: 'grammar', right: 3, of: 4 }] });
  await db.writings.put({ day: 2, text: 'Me llamo Ana. ¿Y tú?', ticked: [1], updatedAt: Date.now() });
  await db.notes.put({ day: 2, text: 'ñ = ny “ish”\n', updatedAt: Date.now() });
  await db.spoken.add({ day: 2, key: 's1', at: Date.now(), rating: 'close' });
  await db.flags.add({ day: 2, key: 'g1', at: Date.now(), shown: 'Me ___ Ana.' });
  await record.saveExplored('place:mexico-0', syllabus.days[4]!, true, 'Sí');
  await record.saveTalk({ talk: 'coffee', ending: 'warm', hints: 0, replies: 8, polite: 4, clear: 1 });
  await db.recordings.put({ key: '2-s1', day: 2, es: 'Hola', at: Date.now(), type: 'audio/mp4', seconds: 1.5, bytes: Uint8Array.from({ length: 70_000 }, (_, i) => i % 256).buffer });
  await record.completeDay(2);
}

const LOOK = { theme: 'light', speed: 0.7, motion: 'reduce' } as const;
const empty: Rows = { lessonProgress: [], attempts: [], cards: [], assessments: [], writings: [], spoken: [], studyTime: [], notes: [], savedWords: [], flags: [], talks: [] };

describe('a backup file', () => {
  it('brings back everything, exactly, on an empty device', async () => {
    await study();
    const before = await everything();
    for (const list of Object.values(before)) expect(list.length).toBeGreaterThan(0);
    const file = await backup.makeBackup(true);
    expect(file.name).toBe('espanol-2026-01-05.json');
    await Promise.all(db.tables.map((t) => t.clear()));
    const opened = await backup.openBackup(file);
    expect(opened.skipped).toBe(0);
    await backup.restore(opened, 'replace');
    expect(plain(await everything())).toEqual(plain(before));
  });
  it('leaves recordings out unless asked, and then leaves the ones here alone', async () => {
    await study();
    const opened = await backup.openBackup(await backup.makeBackup(false));
    expect(opened.rows.recordings).toBeUndefined();
    await backup.restore(opened, 'replace');
    expect(await db.recordings.count()).toBe(1);
  });
  it('accepts everything 120 days of study can save', () => {
    const rows = { ...empty, ...history(120, NOW) } as Rows;
    const opened = readBackup(writeBackup(rows, LOOK, NOW));
    expect(opened).toEqual({ savedAt: NOW, rows, look: LOOK, skipped: 0 });
  });
  it.each([
    ['not a backup', 'hello', 'not-a-backup'],
    ['another app’s file', '{"rows":{}}', 'not-a-backup'],
    ['a list', '[]', 'not-a-backup'],
    ['an empty file', '', 'not-a-backup'],
    ['a file cut short', writeBackup(empty, LOOK, NOW).slice(0, -20), 'damaged'],
    ['a file without its contents', '{"app":"espanol","format":1,"savedAt":"2026-01-05T00:00:00Z"}', 'damaged'],
    ['a file with only nonsense in it', '{"app":"espanol","format":1,"savedAt":"2026-01-05T00:00:00Z","rows":{"notes":[{"day":999}]}}', 'damaged'],
    ['a file from a later version', '{"app":"espanol","format":2,"savedAt":"2026-01-05T00:00:00Z","rows":{}}', 'newer'],
  ])('explains %s', (_, text, problem) => {
    try { readBackup(text); expect.unreachable(); } catch (e) { expect((e as BackupError).problem).toBe(problem); }
  });
  it('leaves out what makes no sense and keeps the rest', () => {
    const text = JSON.stringify({ app: 'espanol', format: 1, savedAt: new Date(NOW).toISOString(), look: { theme: 'pink' }, rows: {
      notes: [{ day: 1, text: 'fine', updatedAt: 5, extra: true }, { day: 121, text: 'no such day', updatedAt: 5 }, null],
      recordings: [{ key: 'a', day: 1, es: 'x', at: 1, type: 'audio/mp4', seconds: 1, bytes: '***' }], unknownTable: [1],
    } });
    const opened = readBackup(text);
    expect(opened.rows.notes).toEqual([{ day: 1, text: 'fine', updatedAt: 5 }]);
    expect(opened.rows.recordings).toEqual([]);
    expect(opened).toMatchObject({ skipped: 3 });
    expect(opened.look).toBeUndefined();
  });
});

describe('combining two copies', () => {
  const a = { ...empty, ...history(12, NOW) } as Rows, b = { ...empty, ...history(7, NOW - 40 * DAY) } as Rows;
  const sorted = (rows: Rows) => Object.fromEntries(Object.entries(rows).map(([k, v]) => [k, v!.map((r: object) => JSON.stringify(Object.entries(r).sort())).sort()]));
  it('changes nothing when they are the same or one is empty', () => {
    expect(sorted(merge(a, a))).toEqual(sorted(a));
    expect(sorted(merge(a, empty))).toEqual(sorted(a));
    expect(sorted(merge(empty, a))).toEqual(sorted(a));
  });
  it('gives the same result either way round, and again', () => {
    expect(sorted(merge(a, b))).toEqual(sorted(merge(b, a)));
    expect(sorted(merge(merge(a, b), b))).toEqual(sorted(merge(a, b)));
  });
  it('keeps the furthest you got in each copy', () => {
    const day = (p: object) => ({ ...empty, lessonProgress: [{ day: 3, startedAt: 100, step: 'g2', activeSeconds: 50, ...p }] });
    const both = (x: object, y: object) => merge(day(x), day(y)).lessonProgress[0];
    expect(both({ completedAt: 900 }, { startedAt: 500, step: 'g1' })).toEqual({ day: 3, startedAt: 500, step: 'g1', activeSeconds: 50, completedAt: 900 });
    expect(both({ completedAt: 900 }, { completedAt: 700, activeSeconds: 80 })).toMatchObject({ completedAt: 700, activeSeconds: 80 });
    // A day skipped later on one device can still be resumed from the other.
    expect(both({}, { startedAt: 800, step: '', skippedAt: 800 })).toMatchObject({ step: 'g2', startedAt: 100, skippedAt: 800 });
  });
  it('keeps the newer schedule of a word, and all it has proved', () => {
    const card = a.cards[0]!;
    const other = { ...card, lastReview: card.lastReview! + 5 * DAY, due: 1, goodDays: 1, longestGap: 40, addedAt: card.addedAt - DAY, learnedAt: 5 };
    expect(merge(a, { ...empty, cards: [other] }).cards.find((c) => c.id === card.id)).toEqual({ ...other, goodDays: Math.max(1, card.goodDays), longestGap: 40 });
  });
  it('keeps the newer note, the longer study time, and an answer you overruled', () => {
    const one = (text: string, updatedAt: number, seconds: number, extra: object) => ({ ...empty,
      notes: [{ day: 1, text, updatedAt }], studyTime: [{ date: '2026-01-05', seconds }], attempts: [{ ...a.attempts[0]!, id: updatedAt, result: 'wrong' as const, ...extra }] });
    const m = merge(one('old', 1, 900, {}), one('new', 2, 600, { overruled: true, result: 'right' }));
    expect(m.notes).toEqual([{ day: 1, text: 'new', updatedAt: 2 }]);
    expect(m.studyTime).toEqual([{ date: '2026-01-05', seconds: 900 }]);
    expect(m.attempts).toEqual([{ ...a.attempts[0]!, id: 1, overruled: true, result: 'right' }]);
  });
});

describe('restoring', () => {
  it('combines by default without disturbing an answer that is still on screen', async () => {
    await study();
    const [first, second] = await db.attempts.toArray();
    await db.attempts.update(second!.id!, { at: first!.at + 1000 });
    const file = await backup.openBackup(await backup.makeBackup(false));
    await Promise.all(db.tables.map((t) => t.clear()));
    at(3);
    const mine = (await answer('nada'))!;
    await backup.restore(file, 'combine');
    expect(await db.attempts.count()).toBe(4);
    await record.overrule(mine);
    expect(await db.attempts.get(mine)).toMatchObject({ given: 'nada', overruled: true });
  });
  it('can be undone, and the undoing can be undone', async () => {
    await study();
    const mine = await everything();
    await backup.restore({ savedAt: 1, skipped: 0, rows: { ...empty, recordings: [] } }, 'replace');
    expect(await db.attempts.count() + await db.recordings.count()).toBe(0);
    const [point] = await db.restorePoints.toArray();
    expect(point).toMatchObject({ at: NOW, before: 'restore' });
    await backup.goBackTo(point!.id!);
    expect(plain(await everything())).toEqual(plain(mine));
  });
  it('keeps the last three restore points, and none of an empty device', async () => {
    await backup.restore({ savedAt: 1, skipped: 0, rows: empty }, 'combine');
    expect(await db.restorePoints.count()).toBe(0);
    await study();
    for (let i = 1; i <= 5; i++) { at(i); await backup.restore({ savedAt: 1, skipped: 0, rows: empty }, 'combine'); }
    expect((await db.restorePoints.toArray()).map((p) => p.at)).toEqual([3, 4, 5].map((d) => NOW + d * DAY));
  });
  it('changes nothing at all if it fails half way', async () => {
    await study();
    const before = await everything();
    const broken = { ...empty, notes: [{ text: 'no day' }] } as unknown as Rows;
    await expect(backup.restore({ savedAt: 1, skipped: 0, rows: broken }, 'replace')).rejects.toThrow();
    expect(plain(await everything())).toEqual(plain(before));
    expect(await db.restorePoints.count()).toBe(0);
  });
  it('takes on the settings of the file only when it replaces everything', async () => {
    preferences.set({ theme: 'dark', speed: 1 });
    await backup.restore({ savedAt: 1, skipped: 0, rows: empty, look: LOOK }, 'combine');
    expect(preferences.get()).toMatchObject({ theme: 'dark', welcomed: true });
    await backup.restore({ savedAt: 1, skipped: 0, rows: empty, look: LOOK }, 'replace');
    expect(preferences.get()).toMatchObject({ theme: 'light', speed: 0.7 });
  });
});

it('an app update keeps everything, and a copy from before it', async () => {
  await Dexie.delete('espanol');
  db.close();
  const old = new Dexie('espanol');
  old.version(1).stores({ lessonProgress: 'day' });
  old.version(2).stores({
    attempts: '++id, at, day', cards: 'id, due', assessments: '++id, day', writings: 'day', recordings: 'key, at',
    spoken: '++id, day', studyTime: 'date', notes: 'day', savedWords: 'word', flags: '++id',
  });
  await old.table('lessonProgress').add({ day: 1, startedAt: 1, step: 'g1', activeSeconds: 9 });
  await old.table('notes').add({ day: 1, text: 'mine', updatedAt: 1 });
  old.close();
  await db.open();
  expect(await db.notes.toArray()).toEqual([{ day: 1, text: 'mine', updatedAt: 1 }]);
  const points = await db.restorePoints.toArray();
  expect(points[0]).toMatchObject({ before: 'update', rows: { lessonProgress: [{ day: 1, step: 'g1' }], notes: [{ text: 'mine' }] } });
  // A conversation finished since then is not touched by going back to a copy that knew nothing of conversations.
  await record.saveTalk({ talk: 'coffee', ending: 'warm', hints: 0, replies: 8, polite: 4, clear: 1 });
  const { talks: _, ...older } = points[0]!.rows;
  const id = await db.restorePoints.add({ at: 1, before: 'update', rows: older as Rows });
  await backup.goBackTo(id!);
  expect(await db.talks.count()).toBe(1);
  expect(await db.notes.toArray()).toHaveLength(1);
});
