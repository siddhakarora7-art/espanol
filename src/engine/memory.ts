import { fsrs, Rating, type Card } from 'ts-fsrs';
import { dateKey, daysBetween, startOfTomorrow } from './dates.ts';

/** Spaced repetition. Intervals are whole days, aiming for a 90% chance of remembering. */
const scheduler = fsrs({ enable_short_term: false, request_retention: 0.9 });

export type Grade = 'again' | 'hard' | 'good';
const RATING = { again: Rating.Again, hard: Rating.Hard, good: Rating.Good } as const;

export interface ReviewCard {
  /** "word:hola", "word:hola:produce" or "concept:greetings". */
  id: string;
  kind: 'word' | 'concept';
  ref: string;
  mode: 'recognise' | 'produce';
  addedAt: number;
  due: number;
  lastReview?: number;
  stability: number;
  difficulty: number;
  scheduledDays: number;
  reps: number;
  lapses: number;
  state: number;
  learningSteps: number;
  /** How many different dates you remembered it on, and the latest of them. */
  goodDays: number;
  lastGoodOn?: string;
  /** When it first counted as learned. */
  learnedAt?: number;
  /** The longest gap, in days, after which you still remembered it. */
  longestGap: number;
}

export const cardId = (kind: ReviewCard['kind'], ref: string, mode: ReviewCard['mode'] = 'recognise') =>
  `${kind}:${ref}${mode === 'produce' ? ':produce' : ''}`;

export const newCard = (kind: ReviewCard['kind'], ref: string, now: number, mode: ReviewCard['mode'] = 'recognise'): ReviewCard => ({
  id: cardId(kind, ref, mode), kind, ref, mode, addedAt: now, due: now, stability: 0, difficulty: 0, scheduledDays: 0,
  reps: 0, lapses: 0, state: 0, learningSteps: 0, goodDays: 0, longestGap: 0,
});

const toFsrs = (c: ReviewCard): Card => ({
  due: new Date(c.due), stability: c.stability, difficulty: c.difficulty, scheduled_days: c.scheduledDays, reps: c.reps,
  lapses: c.lapses, state: c.state, learning_steps: c.learningSteps, ...(c.lastReview ? { last_review: new Date(c.lastReview) } : {}),
}) as Card;

export function review(card: ReviewCard, grade: Grade, now: number): ReviewCard {
  // A device clock set back must not break the schedule.
  const at = Math.max(now, card.lastReview ?? 0);
  const { card: next } = scheduler.next(toFsrs(card), new Date(at), RATING[grade]);
  const today = dateKey(at);
  const remembered = grade !== 'again';
  const goodDays = card.goodDays + (remembered && card.lastGoodOn !== today ? 1 : 0);
  const gap = remembered && card.lastReview ? daysBetween(card.lastReview, at) : 0;
  const learnedAt = card.learnedAt ?? (goodDays >= 2 ? at : undefined);
  // The first recall happens minutes after meeting a word, which proves little, so it always comes back the next day.
  const first = card.kind === 'word' && card.reps === 0;
  return {
    ...card, due: first ? at + 86_400_000 : +new Date(next.due), lastReview: at, stability: next.stability, difficulty: next.difficulty,
    scheduledDays: first ? 1 : next.scheduled_days, reps: next.reps, lapses: next.lapses, state: next.state, learningSteps: next.learning_steps,
    goodDays, longestGap: Math.max(card.longestGap, gap),
    ...(remembered ? { lastGoodOn: today } : {}), ...(learnedAt ? { learnedAt } : {}),
  };
}

/** The predicted chance of remembering it right now, from 0 to 1. */
export const recallChance = (card: ReviewCard, now: number): number =>
  card.lastReview ? Number(scheduler.retrievability(toFsrs(card), new Date(Math.max(now, card.lastReview)))) : 0;

/** Remembered on at least two different days. */
export const isLearned = (card: ReviewCard) => card.goodDays >= 2;
/** Remembered after at least three weeks away, and still likely to be remembered today. */
export const isRetained = (card: ReviewCard, now: number) => card.longestGap >= 21 && recallChance(card, now) >= 0.85;
/** Once you recognise a word reliably, you are asked to produce it too. */
export const readyToProduce = (card: ReviewCard) => card.kind === 'word' && card.mode === 'recognise' && card.stability >= 7;

export const isDue = (card: ReviewCard, now: number) => card.due < startOfTomorrow(now);

/**
 * Chooses a session. After a long break the ones you are most likely to still save come first.
 * Weak grammar is included even before it is due.
 */
export function pickReview(cards: readonly ReviewCard[], now: number, limit: number, weak: ReadonlySet<string> = new Set()): ReviewCard[] {
  const today = dateKey(now);
  const urgent = cards.filter((c) => c.kind === 'concept' && weak.has(c.ref) && (c.lastReview === undefined || dateKey(c.lastReview) !== today)).slice(0, Math.ceil(limit / 4));
  const chosen = new Set(urgent.map((c) => c.id));
  const due = cards
    .filter((c) => isDue(c, now) && !chosen.has(c.id))
    .map((card) => ({ card, chance: recallChance(card, now) }))
    .sort((a, b) => b.chance - a.chance || a.card.id.localeCompare(b.card.id));
  const taken: ReviewCard[] = [...urgent];
  const words = new Set<string>();
  for (const { card } of due) {
    if (taken.length >= limit) break;
    // Never ask for a word and its meaning in the same session: one gives away the other.
    if (card.kind === 'word') { if (words.has(card.ref)) continue; words.add(card.ref); }
    taken.push(card);
  }
  return taken;
}
