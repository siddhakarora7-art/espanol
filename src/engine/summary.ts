import { syllabus } from '../../content/syllabus/index.ts';
import { SKILLS, type Skill } from '../content/syllabus-types.ts';
import { doneDays, nextDay, skippedDays, type LessonProgress } from './course.ts';
import { dateKey, lastDates } from './dates.ts';
import { isDue, isLearned, isRetained, type ReviewCard } from './memory.ts';
import { correct, isEvidence, statusOf, weakAreas, type Attempt, type Status, type WeakArea } from './skills.ts';

export interface StudyTime { date: string; seconds: number }
export interface Spoken { id?: number; at: number; day: number; key: string; rating: 'unclear' | 'close' | 'clear' }
export interface Writing { day: number; text: string; ticked: number[]; updatedAt: number }
export interface SkillScore { skill: Skill; right: number; of: number }
export interface Assessment { id?: number; day: number; at: number; scores: SkillScore[] }

export interface Saved {
  progress: LessonProgress[]; attempts: Attempt[]; cards: ReviewCard[]; time: StudyTime[];
  spoken: Spoken[]; writings: Writing[]; assessments: Assessment[];
}

export type Recommendation =
  | { do: 'continue' | 'start'; day: number }
  | { do: 'review'; cards: number }
  | { do: 'practise'; concept: string }
  | { do: 'nothing' };

export interface Summary {
  done: number;
  next: number | undefined;
  seconds: number;
  /** Study time for each of the last 28 days. */
  recent: StudyTime[];
  words: { met: number; learned: number; retained: number };
  /** Words met and learned by the end of each date on which either changed. */
  growth: { date: string; met: number; learned: number }[];
  /** Judged on the last 50 first tries in each skill. */
  skills: (SkillScore & { status: Status })[];
  concepts: { concept: string; right: number; of: number; status: Status }[];
  weak: WeakArea[];
  spoken: { total: number; clear: number };
  writings: number;
  assessments: Assessment[];
  recommended: Recommendation;
}

const RECENT = 50;
/** Enough waiting reviews that new material would only add to what is being forgotten. */
const REVIEW_FIRST = 20;

export function recommend(progress: readonly LessonProgress[], cards: readonly ReviewCard[], weak: readonly WeakArea[], now: number): Recommendation {
  const open = progress.filter((p) => p.completedAt === undefined && p.skippedAt === undefined && p.step).sort((a, b) => b.startedAt - a.startedAt)[0];
  if (open) return { do: 'continue', day: open.day };
  const due = cards.filter((c) => isDue(c, now)).length;
  if (due >= REVIEW_FIRST) return { do: 'review', cards: due };
  const worst = weak[0];
  if (worst && worst.wrong / worst.of >= 0.5) return { do: 'practise', concept: worst.concept };
  const day = nextDay(doneDays(progress), skippedDays(progress));
  if (day !== undefined) return { do: 'start', day };
  return due ? { do: 'review', cards: due } : { do: 'nothing' };
}

export function summarise(saved: Saved, now: number): Summary {
  const attempts = saved.attempts.filter(isEvidence).sort((a, b) => a.at - b.at);
  const score = (list: Attempt[]) => { const recent = list.slice(-RECENT); return { right: recent.filter(correct).length, of: recent.length }; };

  const words = new Map<string, ReviewCard[]>();
  for (const card of saved.cards) if (card.kind === 'word') words.set(card.ref, [...(words.get(card.ref) ?? []), card]);
  const all = [...words.values()];

  const changes = new Map<string, { met: number; learned: number }>();
  const change = (at: number, what: 'met' | 'learned') => {
    const date = dateKey(at);
    const day = changes.get(date) ?? { met: 0, learned: 0 };
    day[what]++;
    changes.set(date, day);
  };
  for (const cards of all) {
    change(Math.min(...cards.map((c) => c.addedAt)), 'met');
    const learned = cards.flatMap((c) => c.learnedAt ?? []);
    if (learned.length) change(Math.min(...learned), 'learned');
  }
  let met = 0, learned = 0;
  const growth = [...changes].sort(([a], [b]) => a.localeCompare(b)).map(([date, c]) => ({ date, met: (met += c.met), learned: (learned += c.learned) }));

  const byConcept = new Map<string, Attempt[]>();
  for (const a of attempts) for (const c of a.concepts) byConcept.set(c, [...(byConcept.get(c) ?? []), a]);
  const minutes = new Map(saved.time.map((t) => [t.date, t.seconds]));
  const weak = weakAreas(attempts);

  return {
    done: doneDays(saved.progress).size,
    next: nextDay(doneDays(saved.progress), skippedDays(saved.progress)),
    seconds: saved.time.reduce((sum, t) => sum + t.seconds, 0),
    recent: lastDates(28, now).map((date) => ({ date, seconds: minutes.get(date) ?? 0 })),
    words: { met: all.length, learned: all.filter((c) => c.some(isLearned)).length, retained: all.filter((c) => c.some((x) => isRetained(x, now))).length },
    growth,
    // "speaking" holds questions about pronunciation. Nothing here can measure how you sound.
    skills: SKILLS.map((skill) => {
      const own = attempts.filter((a) => a.skill === skill);
      return { skill, ...score(own), status: statusOf(own, skill !== 'reading' && skill !== 'listening' && skill !== 'speaking') };
    }),
    concepts: [...byConcept].map(([concept, own]) => ({ concept, ...score(own), status: statusOf(own, syllabus.concepts[concept]?.area !== 'pronunciation') })),
    weak,
    spoken: { total: saved.spoken.length, clear: saved.spoken.filter((s) => s.rating === 'clear').length },
    writings: saved.writings.filter((w) => w.text.trim()).length,
    assessments: [...saved.assessments].sort((a, b) => a.at - b.at),
    recommended: recommend(saved.progress, saved.cards, weak, now),
  };
}

/** Right answers by skill, in the order skills are taught. */
export function scoresOf(attempts: readonly Pick<Attempt, 'skill' | 'result'>[]): SkillScore[] {
  return SKILLS.map((skill) => { const own = attempts.filter((a) => a.skill === skill); return { skill, right: own.filter(correct).length, of: own.length }; }).filter((s) => s.of > 0);
}

/** A phase final is passed when every skill it scores reaches 70%. */
export const passed = (scores: readonly SkillScore[]) => scores.length > 0 && scores.every((s) => s.right / s.of >= 0.7);
