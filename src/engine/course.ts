import { DAYS_PER_PHASE } from '../content/phases.ts';

export const COURSE_DAYS = 120;

export interface LessonProgress {
  day: number;
  startedAt: number;
  completedAt?: number;
  /** Where to resume: which of the six blocks, and which step inside it. */
  block: number;
  step: number;
  activeSeconds: number;
}

export const doneDays = (progress: readonly LessonProgress[]): Set<number> =>
  new Set(progress.filter((p) => p.completedAt !== undefined).map((p) => p.day));

/** The first day not finished yet, however long ago the last one was. Undefined once all are done. */
export function nextDay(done: ReadonlySet<number>): number | undefined {
  for (let day = 1; day <= COURSE_DAYS; day++) if (!done.has(day)) return day;
  return undefined;
}

export const daysOfPhase = (phase: number): number[] =>
  Array.from({ length: DAYS_PER_PHASE }, (_, i) => (phase - 1) * DAYS_PER_PHASE + i + 1);

/** Turns the day in a web address into a real day, or undefined. */
export function parseDay(text: string | undefined): number | undefined {
  if (!text || !/^[1-9]\d{0,2}$/.test(text)) return undefined;
  const day = Number(text);
  return day <= COURSE_DAYS ? day : undefined;
}
