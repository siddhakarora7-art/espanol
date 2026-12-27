import type { Exercise } from '../content/schema.ts';
import type { SyllabusDay } from '../content/syllabus-types.ts';
import type { Result, Verdict } from '../engine/answers.ts';
import { dateKey } from '../engine/dates.ts';
import { cardId, newCard, readyToProduce, review, type Grade } from '../engine/memory.ts';
import { correct, type Attempt } from '../engine/skills.ts';
import { factsOf, type Section } from '../engine/steps.ts';
import { scoresOf } from '../engine/summary.ts';
import type { TalkResult } from '../world/journey.ts';
import { db } from './db.ts';

/** Every change to your saved learning goes through here, one complete transaction at a time. */

/** Opens a day, or picks it up where it was left. */
export const beginDay = (day: number, step?: string) =>
  db.transaction('rw', db.lessonProgress, async () => {
    const saved = await db.lessonProgress.get(day);
    // A day skipped earlier has no lesson of its own to resume.
    const fresh = !saved || !saved.step;
    await db.lessonProgress.put({ activeSeconds: 0, ...saved, day, startedAt: fresh ? Date.now() : saved.startedAt, step: step ?? (saved?.step || 'welcome') });
  });

export interface Answered { first: Result; last: Result; given: string; id?: number }
export interface Sitting { step: string; startedAt: number; quizAt?: number; answers: Record<string, Answered>; saved: boolean }

/** Opens a day with everything already answered in it. Without storage the lesson still runs, but nothing is kept. */
export async function openSitting(day: number, step?: string): Promise<Sitting> {
  try {
    await beginDay(day, step);
    const { step: at, startedAt, quizAt } = (await db.lessonProgress.get(day))!;
    const answers: Sitting['answers'] = {};
    for (const a of await db.attempts.where('day').equals(day).sortBy('at')) {
      if (a.sitting === 'review' || a.sitting === 'explore' || a.at < (a.sitting === 'assessment' ? quizAt ?? startedAt : startedAt)) continue;
      const before = answers[a.key];
      answers[a.key] = before ? { ...before, last: a.result } : { first: a.result, last: a.result, given: a.given ?? '', id: a.id! };
    }
    return { step: at, startedAt, ...(quizAt ? { quizAt } : {}), answers, saved: true };
  } catch {
    return { step: step ?? 'welcome', startedAt: Date.now(), answers: {}, saved: false };
  }
}

/** Starts an assessment again, leaving the rest of the day as it was. */
export async function retakeAssessment(day: number, step: string): Promise<number> {
  const quizAt = Date.now();
  await db.lessonProgress.update(day, { quizAt, step });
  return quizAt;
}

export const saveTicks = (day: number, ticked: number[]) => db.lessonProgress.update(day, { ticked });

export const toggleWord = (word: string, day: number) =>
  db.transaction('rw', db.savedWords, async () => {
    if (await db.savedWords.get(word)) await db.savedWords.delete(word);
    else await db.savedWords.add({ word, day, at: Date.now() });
  });

/** Takes a day again from the start. It stays done, and earlier answers stay in your history. */
export const restartDay = (day: number) => db.lessonProgress.update(day, { step: 'welcome', startedAt: Date.now() });

export const saveStep = (day: number, step: string) => db.lessonProgress.update(day, { step });

export const completeDay = (day: number) =>
  db.transaction('rw', db.lessonProgress, async () => {
    const saved = await db.lessonProgress.get(day);
    if (saved && saved.completedAt === undefined) await db.lessonProgress.update(day, { completedAt: Date.now() });
  });

/** After passing a phase final early: the days before it stop holding you back, but are not marked done. */
export const skipTo = (day: number) =>
  db.transaction('rw', db.lessonProgress, async () => {
    for (let earlier = 1; earlier < day; earlier++) {
      const saved = await db.lessonProgress.get(earlier);
      if (saved?.completedAt === undefined) await db.lessonProgress.put({ startedAt: Date.now(), step: '', activeSeconds: 0, ...saved, day: earlier, skippedAt: Date.now() });
    }
  });

export const saveAnswer = (day: SyllabusDay, section: Section, e: Exercise, verdict: Verdict, given: string, sitting: Attempt['sitting']) =>
  db.attempts.add({ at: Date.now(), day: day.day, key: e.id, sitting, ...factsOf(e, section, day), result: verdict.result, given });

/** "My answer means the same": the attempt counts as right, and the record says why. */
export const overrule = (id: number) => db.attempts.update(id, { result: 'right', overruled: true });

/** Adds words to review the first time you meet them. */
export const meetWords = (words: readonly string[]) =>
  db.transaction('rw', db.cards, async () => {
    const now = Date.now();
    for (const word of words) if (!(await db.cards.get(cardId('word', word)))) await db.cards.add(newCard('word', word, now));
  });

/** Grades one review card, and starts asking for a word in Spanish once you recognise it reliably. */
export const gradeCard = (id: string, grade: Grade) =>
  db.transaction('rw', db.cards, async () => {
    const card = await db.cards.get(id);
    if (!card) return;
    const next = review(card, grade, Date.now());
    await db.cards.put(next);
    const produce = cardId('word', card.ref, 'produce');
    // Due tomorrow at the earliest, because you have just seen the answer.
    if (readyToProduce(next) && !(await db.cards.get(produce))) await db.cards.add({ ...newCard('word', card.ref, Date.now(), 'produce'), due: Date.now() + 86_400_000 });
  });

/** A review answer is evidence too. */
export const saveReviewAnswer = (key: string, day: SyllabusDay, facts: Pick<Attempt, 'skill' | 'concepts' | 'cefr' | 'produce'>, result: Attempt['result'], given = '') =>
  db.attempts.add({ at: Date.now(), day: day.day, key, sitting: 'review', ...facts, result, given });

/** An answer about a country or a place. It earns experience, but says nothing about a skill. */
export const saveExplored = (key: string, day: SyllabusDay, right: boolean, given: string) =>
  db.attempts.add({ at: Date.now(), day: day.day, key, sitting: 'explore', skill: 'vocabulary', concepts: [], cefr: day.cefr, produce: false, result: right ? 'right' : 'wrong', given });

export const saveTalk = (result: Omit<TalkResult, 'id' | 'at'>) => db.talks.add({ at: Date.now(), ...result });

const gradeFor = (share: number): Grade => (share >= 0.8 ? 'good' : share >= 0.6 ? 'hard' : 'again');

/** Reschedules a grammar topic after extra practice on it. */
export const gradeConcept = (concept: string, share: number) =>
  db.transaction('rw', db.cards, async () => {
    const card = (await db.cards.get(cardId('concept', concept))) ?? newCard('concept', concept, Date.now());
    await db.cards.put(review(card, gradeFor(share), Date.now()));
  });

/** After a grammar section, schedules its concepts according to how the first tries went. */
export const scheduleConcepts = (plan: SyllabusDay, since: number) =>
  db.transaction('rw', db.cards, db.attempts, async () => {
    const attempts = await db.attempts.where('day').equals(plan.day).filter((a) => a.at >= since && a.sitting === 'lesson').toArray();
    for (const concept of plan.introduces) {
      const own = attempts.filter((a) => a.concepts.includes(concept));
      if (!own.length) continue;
      const id = cardId('concept', concept);
      const card = (await db.cards.get(id)) ?? newCard('concept', concept, Date.now());
      // Once a day is enough, however often the section is reopened.
      if (card.lastReview && dateKey(card.lastReview) === dateKey(Date.now())) continue;
      const share = own.filter(correct).length / own.length;
      await db.cards.put(review(card, gradeFor(share), Date.now()));
    }
  });

/** Saves an assessment's results once for each sitting. */
export const saveAssessment = (day: number, since: number) =>
  db.transaction('rw', db.assessments, db.attempts, async () => {
    const attempts = (await db.attempts.where('day').equals(day).toArray()).filter((a) => a.at >= since && a.sitting === 'assessment');
    if (!attempts.length || (await db.assessments.where('day').equals(day).filter((a) => a.at >= since).count())) return;
    await db.assessments.add({ day, at: Date.now(), scores: scoresOf(attempts) });
  });

/** Adds active study time to today and, during a lesson, to that day of the course. */
export const addTime = (seconds: number, day?: number) =>
  db.transaction('rw', db.studyTime, db.lessonProgress, async () => {
    const date = dateKey(Date.now());
    await db.studyTime.put({ date, seconds: ((await db.studyTime.get(date))?.seconds ?? 0) + seconds });
    const saved = day === undefined ? undefined : await db.lessonProgress.get(day);
    if (saved) await db.lessonProgress.update(saved.day, { activeSeconds: saved.activeSeconds + seconds });
  });
