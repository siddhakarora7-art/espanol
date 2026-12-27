import { countries } from '../../content/countries/index.ts';
import { scenes } from '../../content/scenes/index.ts';
import { syllabus } from '../../content/syllabus/index.ts';
import { talks } from '../../content/talks/index.ts';
import { PHASES } from '../content/phases.ts';
import { daysBetween } from '../engine/dates.ts';
import { isLearned, type ReviewCard } from '../engine/memory.ts';
import { correct, type Attempt } from '../engine/skills.ts';
import { passed, type Saved } from '../engine/summary.ts';

/**
 * Experience, levels, collected cards and badges.
 * All of it is worked out from the answers you've given, so none of it is stored, and opening the app earns nothing.
 */

/** One conversation, taken to its end. */
export interface TalkResult { id?: number; at: number; talk: string; ending: string; hints: number; replies: number; polite: number; clear: number }

export type Lived = Pick<Saved, 'attempts' | 'cards' | 'assessments' | 'spoken' | 'writings'> & { talks: TalkResult[] };

export interface Badge { id: string; group: 'Conversations' | 'Finals' | 'Words' | 'Practice' | 'World'; name: string; how: string; have: number; of: number }

export interface Journey {
  xp: number;
  level: number;
  /** Points gained since this level began, and how many it takes to reach the next. */
  into: number;
  span: number;
  /** Words you still knew after a week or more. */
  collected: Set<string>;
  learned: Set<string>;
  /** Which endings you've found in each conversation. */
  endings: Map<string, Set<string>>;
  /** The questions answered right at the first try, by country or scene. */
  explored: Map<string, number>;
  badges: Badge[];
}

/** A word joins your collection once you've remembered it after this many days. */
export const COLLECT_AFTER = 7;

const levelStart = (level: number) => 50 * level * (level - 1);
export function levelOf(xp: number): Pick<Journey, 'level' | 'into' | 'span'> {
  let level = 1;
  while (xp >= levelStart(level + 1)) level++;
  return { level, into: xp - levelStart(level), span: levelStart(level + 1) - levelStart(level) };
}

/** The longer you went without seeing something, the more remembering it is worth. */
const recall = (gap: number) => (gap >= 21 ? 30 : gap >= 7 ? 15 : gap >= 1 ? 5 : 0);

/** Points for each answer, in time order. Repeating something you've just seen is worth nothing. */
export function pointsFor(attempts: readonly Attempt[]): number[] {
  const won = new Set<string>();
  const seen = new Map<string, number>();
  return attempts.map((a) => {
    if (a.sitting === 'again') return 0;
    if (a.sitting === 'review') {
      const before = seen.get(a.key);
      seen.set(a.key, a.at);
      if (!correct(a)) return 0;
      if (before !== undefined) return recall(daysBetween(before, a.at));
      // A review card's first recall comes minutes after meeting the word.
      return /^(word|concept):/.test(a.key) ? 0 : a.produce ? 10 : 5;
    }
    const key = `${a.sitting === 'explore'} ${a.day} ${a.key}`;
    if (a.sitting === 'explore') {
      // Only the first answer to these counts, because the page then shows you the right one.
      if (seen.has(key)) return 0;
      seen.set(key, a.at);
      return correct(a) ? 5 : 0;
    }
    if (!correct(a) || won.has(key)) return 0;
    won.add(key);
    return a.produce ? 10 : 5;
  });
}

const share = (scores: { right: number; of: number }[]) => scores.reduce((n, s) => n + s.right, 0) / Math.max(1, scores.reduce((n, s) => n + s.of, 0));

export function journeyOf(lived: Lived): Journey {
  const attempts = [...lived.attempts].sort((a, b) => a.at - b.at);
  let xp = pointsFor(attempts).reduce((a, b) => a + b, 0);

  // Assessments count at their best.
  const best = new Map<number, number>();
  for (const a of lived.assessments) best.set(a.day, Math.max(best.get(a.day) ?? 0, share(a.scores)));
  for (const [day, value] of best) xp += Math.round(value * (day % 20 === 0 ? 200 : 100));

  // Every different ending of a conversation counts once, and for more if you didn't need the English.
  const endings = new Map<string, Set<string>>();
  const talked = new Map<string, number>();
  for (const t of lived.talks) {
    endings.set(t.talk, (endings.get(t.talk) ?? new Set()).add(t.ending));
    const key = `${t.talk} ${t.ending}`;
    talked.set(key, Math.max(talked.get(key) ?? 0, t.hints ? 10 : 20));
  }
  for (const points of talked.values()) xp += points;

  const explored = new Map<string, number>();
  const answered = new Set<string>();
  for (const a of attempts) {
    // You can answer again until it's right. What you've explored counts every question you got there with.
    if (a.sitting !== 'explore' || !correct(a) || answered.has(a.key)) continue;
    answered.add(a.key);
    const place = a.key.replace(/^\w+:/, '').replace(/-\d+$/, '');
    explored.set(place, (explored.get(place) ?? 0) + 1);
  }

  const words = lived.cards.filter((c) => c.kind === 'word');
  const collected = new Set(words.filter((c) => c.longestGap >= COLLECT_AFTER).map((c) => c.ref));
  return {
    xp, ...levelOf(xp), collected, learned: new Set(words.filter(isLearned).map((c) => c.ref)), endings, explored,
    badges: badgesOf(lived, attempts, words, collected, explored),
  };
}

/** Each badge names something you showed you can do. None can be lost, and none is for turning up. */
function badgesOf(lived: Lived, attempts: readonly Attempt[], words: readonly ReviewCard[], collected: ReadonlySet<string>, explored: ReadonlyMap<string, number>): Badge[] {
  const badge = (group: Badge['group'], id: string, name: string, how: string, have: number, of = 1): Badge => ({ id, group, name, how, have: Math.min(have, of), of });
  const right = attempts.filter((a) => a.sitting !== 'again' && a.sitting !== 'explore' && correct(a));
  const produced = right.filter((a) => a.produce).length;
  const heard = right.filter((a) => a.skill === 'listening').length;
  const verbs = new Set(right.filter((a) => a.key.startsWith('verb:')).map((a) => a.key)).size;
  const kept = new Set(words.filter((c) => c.longestGap >= 21).map((c) => c.ref)).size;
  const spoken = new Set(lived.spoken.map((s) => `${s.day} ${s.key}`)).size;
  const written = lived.writings.filter((w) => w.text.trim()).length;
  const known = countries.filter((c) => (explored.get(c.id) ?? 0) >= c.challenge.length).length;
  const found = scenes.filter((s) => (explored.get(s.id) ?? 0) >= s.tasks.length).length;
  return [
    ...talks.map((t) => {
      const great = new Set(Object.values(t.endings).filter((e) => e.outcome === 'great').map((e) => e.id));
      return badge('Conversations', `talk-${t.id}`, t.ability, `Reach a great ending in “${t.title.en}” without translating a line.`, lived.talks.some((r) => r.talk === t.id && !r.hints && great.has(r.ending)) ? 1 : 0);
    }),
    ...PHASES.map((p) => {
      const day = p.phase * 20;
      const last = syllabus.days[day - 1]!.kind === 'final';
      return badge('Finals', `final-${p.phase}`, last ? 'Passed the final assessment' : `Passed the final of ${p.name}`, `Get at least 70% in every skill on Day ${day}.`, lived.assessments.some((a) => a.day === day && passed(a.scores)) ? 1 : 0);
    }),
    badge('Words', 'words-50', 'Remembered 50 words after a week', 'Collect 50 word cards.', collected.size, 50),
    badge('Words', 'words-250', 'Remembered 250 words after a week', 'Collect 250 word cards.', collected.size, 250),
    badge('Words', 'words-1000', 'Remembered 1,000 words after a week', 'Collect 1,000 word cards.', collected.size, 1000),
    badge('Words', 'kept-100', 'Still knew 100 words after three weeks', 'Remember 100 different words after at least three weeks without seeing them.', kept, 100),
    badge('Practice', 'produced-250', 'Wrote 250 right answers in Spanish', 'Counts anything you had to write or build yourself.', produced, 250),
    badge('Practice', 'produced-2500', 'Wrote 2,500 right answers in Spanish', 'Counts anything you had to write or build yourself.', produced, 2500),
    badge('Practice', 'heard-200', 'Understood 200 things by ear', 'Answer 200 listening questions right.', heard, 200),
    badge('Practice', 'verbs-100', 'Gave 100 verb forms from memory', 'Fill in tables in the grammar lab. Each form counts once.', verbs, 100),
    badge('Practice', 'spoken-50', 'Said 50 different lines aloud', 'Record them and compare yourself with the reference.', spoken, 50),
    badge('Practice', 'written-20', 'Wrote 20 texts', 'Do the writing task on 20 different days.', written, 20),
    badge('World', 'places-5', 'Knew your way round five countries', 'Get every question right in five countries.', known, 5),
    badge('World', 'places-all', 'Knew your way round all 21', 'Get every question right in every country.', known, countries.length),
    badge('World', 'scenes-5', 'Followed directions in every place', 'Find everything people ask for in all five scenes.', found, scenes.length),
  ];
}
