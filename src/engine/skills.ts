import type { Cefr, Skill } from '../content/syllabus-types.ts';
import type { Result } from './answers.ts';
import { daysBetween } from './dates.ts';

export interface Attempt {
  id?: number;
  at: number;
  day: number;
  /** The exercise, or the review card, that was answered. */
  key: string;
  /**
   * `again` marks a second go at the same question, and `explore` a question about a country or a place.
   * Both are saved, but neither is evidence of a skill.
   */
  sitting: 'lesson' | 'again' | 'review' | 'assessment' | 'explore';
  skill: Skill;
  concepts: string[];
  cefr: Cefr;
  produce: boolean;
  result: Result;
  given?: string;
  /** You said your translation meant the same, so it counts as right. */
  overruled?: boolean;
}

export type Status = 'not-shown' | 'developing' | 'mastered';

export const ENOUGH = 8;
const WINDOW = 20;

export const correct = (a: Pick<Attempt, 'result'>) => a.result !== 'wrong';
export const isEvidence = (a: Attempt) => a.sitting !== 'again' && a.sitting !== 'explore';

/** `attempts` in time order. Reading and listening cannot involve producing Spanish, so they do not need to. */
export function statusOf(attempts: readonly Attempt[], needsProduction: boolean): Status {
  if (attempts.length < ENOUGH) return 'not-shown';
  const recent = attempts.slice(-WINDOW);
  const right = recent.filter(correct);
  const mastered =
    recent.length === WINDOW && right.length / WINDOW >= 0.85 &&
    (!needsProduction || right.some((a) => a.produce)) &&
    daysBetween(right[0]!.at, right.at(-1)!.at) >= 7;
  return mastered ? 'mastered' : 'developing';
}

export interface WeakArea { concept: string; wrong: number; of: number }

/** The concepts you miss most often, judged on the last ten answers to each. */
export function weakAreas(attempts: readonly Attempt[], limit = 5): WeakArea[] {
  const byConcept = new Map<string, Attempt[]>();
  for (const a of attempts) if (isEvidence(a)) for (const c of a.concepts) byConcept.set(c, [...(byConcept.get(c) ?? []), a]);
  return [...byConcept]
    .map(([concept, all]) => { const recent = all.slice(-10); return { concept, of: recent.length, wrong: recent.filter((a) => !correct(a)).length }; })
    .filter((w) => w.of >= 4 && w.wrong / w.of >= 0.3)
    .sort((a, b) => b.wrong / b.of - a.wrong / a.of || b.of - a.of)
    .slice(0, limit);
}
