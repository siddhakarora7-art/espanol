import type { LessonProgress } from '../engine/course.ts';
import type { ReviewCard } from '../engine/memory.ts';
import type { Attempt } from '../engine/skills.ts';
import type { Rows } from './db.ts';

/** Brings two copies of someone's learning together, without counting anything twice. */

/** `ours` and `theirs` in one list. Where both have the same thing, `pick` decides what to keep. */
function union<T extends object>(ours: readonly T[], theirs: readonly T[], key: (row: T) => string | number, pick: (ours: T, theirs: T) => T): T[] {
  const all = new Map(ours.map((row) => [key(row), row]));
  for (const row of theirs) {
    const own = all.get(key(row));
    all.set(key(row), own ? pick(own, row) : row);
  }
  return [...all.values()];
}

const earliest = (a?: number, b?: number) => (a === undefined ? b : b === undefined ? a : Math.min(a, b));
/** Leaves out a field that neither copy has, so that merging never invents one. */
const maybe = <K extends string>(name: K, value?: number) => (value === undefined ? {} : { [name]: value }) as { [P in K]?: number };
/** Rows numbered by each device's own database arrive without their number and are given a new one. */
const unnumbered = <T extends { id?: number }>(rows: readonly T[]): T[] => rows.map(({ id: _, ...row }) => row as T);

/** A day carries on from whichever copy opened it last, and stays done if it was ever finished. */
function mergeDay(a: LessonProgress, b: LessonProgress): LessonProgress {
  const rank = (p: LessonProgress) => [p.step ? 1 : 0, p.startedAt, p.activeSeconds];
  const [x, y] = [rank(a), rank(b)];
  const first = x.findIndex((v, i) => v !== y[i]);
  const latest = first >= 0 && y[first]! > x[first]! ? b : a;
  return {
    ...latest, activeSeconds: Math.max(a.activeSeconds, b.activeSeconds),
    ...maybe('completedAt', earliest(a.completedAt, b.completedAt)), ...maybe('skippedAt', earliest(a.skippedAt, b.skippedAt)),
  };
}

/** The schedule comes from the latest review. What you had already shown is kept from both. */
function mergeCard(a: ReviewCard, b: ReviewCard): ReviewCard {
  const latest = (b.lastReview ?? 0) > (a.lastReview ?? 0) || (b.lastReview === a.lastReview && b.reps > a.reps) ? b : a;
  return {
    ...latest, addedAt: Math.min(a.addedAt, b.addedAt), goodDays: Math.max(a.goodDays, b.goodDays), longestGap: Math.max(a.longestGap, b.longestGap),
    ...maybe('learnedAt', earliest(a.learnedAt, b.learnedAt)),
  };
}

const mergeAttempt = (a: Attempt, b: Attempt): Attempt => (b.overruled && !a.overruled ? { ...b, id: a.id! } : a);

/** Rows from another database, ready to be numbered afresh in this one. */
export const renumbered = (rows: Rows): Rows => ({ ...rows, attempts: unnumbered(rows.attempts), assessments: unnumbered(rows.assessments), spoken: unnumbered(rows.spoken), flags: unnumbered(rows.flags), talks: unnumbered(rows.talks) });

export function merge(ours: Rows, from: Rows): Rows {
  const theirs = renumbered(from);
  const newer = <T>(at: (row: T) => number) => (a: T, b: T) => (at(b) > at(a) ? b : a);
  const same = <T>(a: T) => a;
  return {
    lessonProgress: union(ours.lessonProgress, theirs.lessonProgress, (p) => p.day, mergeDay),
    attempts: union(ours.attempts, theirs.attempts, (a) => `${a.at} ${a.day} ${a.sitting} ${a.key}`, mergeAttempt),
    cards: union(ours.cards, theirs.cards, (c) => c.id, mergeCard),
    assessments: union(ours.assessments, theirs.assessments, (a) => `${a.at} ${a.day}`, same),
    writings: union(ours.writings, theirs.writings, (w) => w.day, newer((w) => w.updatedAt)),
    spoken: union(ours.spoken, theirs.spoken, (s) => `${s.at} ${s.key}`, same),
    // The longer of the two. Adding them would count the same hour twice whenever one copy came from the other.
    studyTime: union(ours.studyTime, theirs.studyTime, (t) => t.date, newer((t) => t.seconds)),
    notes: union(ours.notes, theirs.notes, (n) => n.day, newer((n) => n.updatedAt)),
    savedWords: union(ours.savedWords, theirs.savedWords, (w) => w.word, same),
    flags: union(ours.flags, theirs.flags, (f) => `${f.at} ${f.day} ${f.key}`, same),
    talks: union(ours.talks, theirs.talks, (t) => `${t.at} ${t.talk}`, same),
    ...(theirs.recordings && { recordings: union(ours.recordings ?? [], theirs.recordings, (r) => r.key, newer((r) => r.at)) }),
  };
}
