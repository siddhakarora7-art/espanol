import 'fake-indexeddb/auto';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { gap } from '../../content/author.ts';
import { syllabus } from '../../content/syllabus/index.ts';
import { check } from '../../src/engine/answers.ts';
import { cardId } from '../../src/engine/memory.ts';
import { db } from '../../src/services/db.ts';
import * as record from '../../src/services/record.ts';

const DAY = 86_400_000;
const at = (days: number) => vi.setSystemTime(new Date(2026, 0, 5, 18).getTime() + days * DAY);
beforeEach(() => { vi.useFakeTimers({ toFake: ['Date'] }); at(0); });
afterEach(async () => { vi.useRealTimers(); await Promise.all(db.tables.map((t) => t.clear())); });

const plan = syllabus.days[1]!;
const g = gap('g1', 'Me ___ Ana.', 'x', 'llamo', 'x', { concepts: ['naming'] });
const answer = (given: string, sitting: 'lesson' | 'again' | 'assessment' = 'lesson') => record.saveAnswer(plan, 'grammar', g, check(g, given), given, sitting);

describe('saving', () => {
  it('resumes a day at the same step and keeps when it began', async () => {
    await record.beginDay(2);
    const began = (await db.lessonProgress.get(2))!.startedAt;
    await record.saveStep(2, 'g3');
    at(30);
    await record.beginDay(2);
    expect(await db.lessonProgress.get(2)).toMatchObject({ step: 'g3', startedAt: began });
    await record.beginDay(2, 'listen');
    expect((await db.lessonProgress.get(2))!.step).toBe('listen');
  });
  it('keeps a day done when it is taken again', async () => {
    await record.beginDay(2);
    await record.completeDay(2);
    const done = (await db.lessonProgress.get(2))!.completedAt;
    at(3);
    await record.restartDay(2);
    await record.completeDay(2);
    expect(await db.lessonProgress.get(2)).toMatchObject({ completedAt: done, step: 'welcome' });
  });
  it('skips only unfinished days, and lets you open one later', async () => {
    await record.beginDay(1);
    await record.completeDay(1);
    await record.skipTo(20);
    expect((await db.lessonProgress.get(1))!.skippedAt).toBeUndefined();
    expect((await db.lessonProgress.get(19))!.skippedAt).toBeDefined();
    expect(await db.lessonProgress.get(20)).toBeUndefined();
    at(1);
    await record.beginDay(5);
    expect(await db.lessonProgress.get(5)).toMatchObject({ step: 'welcome', startedAt: Date.now() });
  });
  it('schedules a concept once a day from first tries', async () => {
    await record.beginDay(2);
    for (const given of ['llamo', 'llamo', 'llama']) await answer(given);
    await answer('llamo', 'again');
    await record.scheduleConcepts(plan, 0);
    const first = await db.cards.get(cardId('concept', 'naming'));
    await record.scheduleConcepts(plan, 0);
    expect(await db.cards.get(cardId('concept', 'naming'))).toEqual(first);
    expect(first).toMatchObject({ reps: 1, kind: 'concept' });
    expect(await db.cards.get(cardId('concept', 'soft-consonants'))).toBeUndefined();
  });
  it('adds a word once, then asks for it in Spanish when it is stable', async () => {
    await record.meetWords(['hola', 'no']);
    await record.gradeCard('word:hola', 'good');
    await record.meetWords(['hola']);
    expect((await db.cards.get('word:hola'))!.reps).toBe(1);
    expect(await db.cards.get('word:hola:produce')).toBeUndefined();
    at(3);
    await record.gradeCard('word:hola', 'good');
    expect((await db.cards.get('word:hola:produce'))!.due).toBe(Date.now() + DAY);
    await record.gradeCard('word:gone', 'good');
  });
  it('saves an assessment once per sitting', async () => {
    await answer('llamo', 'assessment');
    await answer('x', 'assessment');
    await record.saveAssessment(2, 0);
    await record.saveAssessment(2, 0);
    expect(await db.assessments.toArray()).toMatchObject([{ day: 2, scores: [{ skill: 'grammar', right: 1, of: 2 }] }]);
    at(5);
    const again = Date.now();
    await answer('llamo', 'assessment');
    await record.saveAssessment(2, again);
    expect((await db.assessments.toArray()).map((a) => a.scores[0]!.of)).toEqual([2, 1]);
  });
  it('adds time to the date and the lesson', async () => {
    await record.beginDay(2);
    await Promise.all([record.addTime(10, 2), record.addTime(10, 2), record.addTime(10)]);
    expect(await db.studyTime.toArray()).toEqual([{ date: '2026-01-05', seconds: 30 }]);
    expect((await db.lessonProgress.get(2))!.activeSeconds).toBe(20);
  });
  it('lets you overrule a translation, and records that you did', async () => {
    const id = await answer('me llaman');
    await record.overrule(id!);
    expect(await db.attempts.get(id!)).toMatchObject({ result: 'right', overruled: true, given: 'me llaman' });
  });
});
