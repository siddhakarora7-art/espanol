import { shuffle } from '../content/hash.ts';
import { exercisesOf } from '../content/exercises.ts';
import type { DayLesson, Exercise } from '../content/schema.ts';
import type { SyllabusDay, Word } from '../content/syllabus-types.ts';
import { syllabus } from '../../content/syllabus/index.ts';
import { courseWord } from '../engine/language.ts';
import { pickReview, type ReviewCard } from '../engine/memory.ts';
import { weakAreas } from '../engine/skills.ts';
import { factsOf, type Facts, type Section } from '../engine/steps.ts';
import { db } from './db.ts';
import { isWritten, loadLesson } from './lessons.ts';

/** One thing to answer in a review. */
export type ReviewItem = { key: string; card?: ReviewCard; plan: SyllabusDay } & (
  | { kind: 'recognise'; word: Word; about: DayLesson['vocabulary']['items'][number] }
  | { kind: 'exercise'; exercise: Exercise; facts: Facts }
);

const SECTIONS: readonly Section[] = ['vocabulary', 'grammar', 'writing', 'quiz'];

/** Exercises on a grammar topic, from days you have opened. */
async function exercisesOn(concept: string): Promise<{ plan: SyllabusDay; exercise: Exercise; facts: Facts }[]> {
  const begun = new Set((await db.lessonProgress.toArray()).filter((p) => p.step).map((p) => p.day));
  const plans = syllabus.days.filter((d) => begun.has(d.day) && isWritten(d.day) && [...d.introduces, ...d.revisits].includes(concept));
  const found = await Promise.all(plans.map(async (plan) =>
    exercisesOf(await loadLesson(plan.day))
      .filter(({ block, exercise }) => SECTIONS.includes(block as Section) && exercise.type !== 'match')
      .map(({ block, exercise }) => ({ plan, exercise, facts: factsOf(exercise, block as Section, plan) }))
      .filter(({ facts }) => facts.concepts.includes(concept))));
  return shuffle(found.flat(), concept);
}

async function itemFor(card: ReviewCard): Promise<ReviewItem | undefined> {
  if (card.kind === 'concept') {
    const found = await exercisesOn(card.ref);
    const pick = found[card.reps % found.length];
    return pick && { key: card.id, card, kind: 'exercise', ...pick };
  }
  const known = courseWord(card.ref);
  if (!known || !isWritten(known.plan.day)) return undefined;
  const about = (await loadLesson(known.plan.day)).vocabulary.items.find((v) => v.word === card.ref);
  if (!about) return undefined;
  const { word, plan } = known;
  if (card.mode === 'recognise') return { key: card.id, card, kind: 'recognise', plan, word, about };
  return {
    key: card.id, card, kind: 'exercise', plan,
    exercise: { id: card.id, type: 'translate', to: 'es', prompt: word.en, accepted: [...new Set([word.es, ...word.es.split(', ')])], why: `${about.example.es} ${about.example.en}` },
    facts: { skill: 'vocabulary', concepts: [], cefr: plan.cefr, produce: true },
  };
}

const items = async (cards: ReviewCard[]) => (await Promise.all(cards.map(itemFor))).filter((x) => x !== undefined);

/** The next review: what is due, with your weakest grammar brought in early. */
export async function nextReview(limit: number, not: ReadonlySet<string> = new Set()): Promise<ReviewItem[]> {
  const weak = new Set(weakAreas(await db.attempts.orderBy('at').toArray()).map((w) => w.concept));
  return items(pickReview((await db.cards.toArray()).filter((c) => !not.has(c.ref)), Date.now(), limit, weak));
}

/** Today's words, for the first recall at the end of the vocabulary section. */
export async function recallOf(lesson: DayLesson, since: number): Promise<ReviewItem[]> {
  const words = lesson.vocabulary.items.map((v) => v.word);
  const cards = (await db.cards.bulkGet(words.map((w) => `word:${w}`))).filter((c) => c !== undefined);
  return shuffle(await items(cards.filter((c) => (c.lastReview ?? 0) < since)), `recall${lesson.day}`);
}

/** Mixed practice of one kind, from every day you've opened. It starts somewhere else each day. */
export async function drill(type: Exercise['type'], seed: string, count = 8): Promise<ReviewItem[]> {
  const begun = new Set((await db.lessonProgress.toArray()).filter((p) => p.step).map((p) => p.day));
  const plans = syllabus.days.filter((d) => begun.has(d.day) && isWritten(d.day));
  const found = await Promise.all(plans.map(async (plan) =>
    exercisesOf(await loadLesson(plan.day))
      .filter(({ block, exercise }) => SECTIONS.includes(block as Section) && exercise.type === type)
      .map(({ block, exercise }) => ({ key: `${plan.day}-${exercise.id}`, kind: 'exercise' as const, plan, exercise, facts: factsOf(exercise, block as Section, plan) }))));
  return shuffle(found.flat(), seed).slice(0, count);
}

/** Extra practice on one grammar topic. */
export const practiceOn = async (concept: string, count = 8): Promise<ReviewItem[]> => {
  const found = await exercisesOn(concept);
  // Moves on through the exercises each time you come back.
  const from = found.length ? (await db.attempts.where('at').above(0).filter((a) => a.sitting === 'review' && a.concepts.includes(concept)).count()) % found.length : 0;
  return [...found.slice(from), ...found.slice(0, from)].slice(0, count).map((x) => ({ key: `${x.plan.day}-${x.exercise.id}`, kind: 'exercise', ...x }));
};
