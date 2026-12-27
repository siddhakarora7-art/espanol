import { countries } from '../../content/countries/index.ts';
import { scenes } from '../../content/scenes/index.ts';
import { syllabus } from '../../content/syllabus/index.ts';
import { talks } from '../../content/talks/index.ts';
import { hash } from '../content/hash.ts';
import type { LessonProgress } from '../engine/course.ts';
import { dateKey, startOfTomorrow } from '../engine/dates.ts';
import { correct } from '../engine/skills.ts';
import type { Summary } from '../engine/summary.ts';
import type { Journey, Lived } from './journey.ts';

/** Three things worth doing today, chosen from what you're weakest at. They change tomorrow, whether or not you did them. */

export interface Mission { id: string; text: string; to: string; have: number; of: number }

export interface Now {
  summary: Pick<Summary, 'weak' | 'next' | 'done'>;
  journey: Pick<Journey, 'endings' | 'explored'>;
  /** Review cards that are due. */
  due: number;
  progress: readonly LessonProgress[];
  isWritten: (day: number) => boolean;
  now: number;
}

const REVIEW = 10, TOPIC = 5, VERBS = 10, SPEAK = 3;

/** The names of today's missions, such as "review" or "talk:coffee". */
export function chooseMissions({ summary, journey, due, progress, isWritten, now }: Now): string[] {
  const reached = new Set(progress.filter((p) => p.completedAt !== undefined || p.skippedAt !== undefined).map((p) => p.day));
  const seed = hash(dateKey(now));
  const pick = <T,>(list: readonly T[], from: number) => list[(seed + from) % list.length];
  const first = summary.weak.length ? [`topic:${summary.weak[0]!.concept}`] : [];
  if (due >= REVIEW) first.unshift('review');
  const next = summary.next !== undefined && isWritten(summary.next) ? [`day:${summary.next}`] : [];
  // Things in the world that you've reached, but not finished with.
  const talk = pick(talks.filter((t) => reached.has(t.day) && !Object.values(t.endings).some((e) => e.outcome === 'great' && journey.endings.get(t.id)?.has(e.id))), 1);
  const scene = pick(scenes.filter((s) => reached.has(s.day) && (journey.explored.get(s.id) ?? 0) < s.tasks.length), 2);
  const place = pick(countries.filter((c) => reached.has(c.day) && (journey.explored.get(c.id) ?? 0) < c.challenge.length), 3);
  const outside = [talk && `talk:${talk.id}`, scene && `scene:${scene.id}`, place && `place:${place.id}`].filter((x) => x !== undefined && x !== '') as string[];
  // Verb tables begin on Day 16.
  const always = reached.has(16) ? ['verbs', 'speak'] : reached.has(1) ? ['speak'] : [];
  const order = [first[0], next[0], pick(outside, 0), first[1], pick(always, 0), ...outside, ...always];
  return [...new Set(order.filter((x) => x !== undefined))].slice(0, 3);
}

/** What a mission asks for, and how far you are with it. Undefined if it no longer makes sense. */
export function describeMission(id: string, lived: Pick<Lived, 'attempts' | 'spoken' | 'talks'>, progress: readonly LessonProgress[], now: number): Mission | undefined {
  const until = startOfTomorrow(now), from = until - 86_400_000;
  const today = <T extends { at: number }>(rows: readonly T[]) => rows.filter((r) => r.at >= from && r.at < until);
  const [kind, name = ''] = id.split(':');
  const reviewed = today(lived.attempts).filter((a) => a.sitting === 'review' && correct(a));
  const explored = (key: string) => new Set(lived.attempts.filter((a) => a.sitting === 'explore' && correct(a) && a.key.startsWith(`${key}-`)).map((a) => a.key)).size;
  const mission = (text: string, to: string, have: number, of = 1): Mission => ({ id, text, to, have: Math.min(have, of), of });
  switch (kind) {
    case 'review': return mission(`Remember ${REVIEW} things in review`, '/review', reviewed.filter((a) => /^(word|concept):/.test(a.key)).length, REVIEW);
    case 'topic': { const topic = syllabus.concepts[name]; return topic && mission(`Get ${TOPIC} questions right on: ${topic.name}`, `/review/${name}`, reviewed.filter((a) => a.concepts.includes(name)).length, TOPIC); }
    case 'day': return mission(`Finish Day ${name}`, `/day/${name}/lesson`, progress.some((p) => p.day === Number(name) && p.completedAt !== undefined) ? 1 : 0);
    case 'verbs': return mission(`Give ${VERBS} verb forms from memory`, '/practice/lab/verbs', reviewed.filter((a) => a.key.startsWith('verb:')).length, VERBS);
    case 'speak': return mission(`Record ${SPEAK} lines and rate them`, '/practice/speaking', today(lived.spoken).length, SPEAK);
    case 'talk': { const talk = talks.find((t) => t.id === name); return talk && mission(`Have a conversation: ${talk.title.en}`, `/talk/${name}`, today(lived.talks).some((t) => t.talk === name) ? 1 : 0); }
    case 'scene': { const scene = scenes.find((s) => s.id === name); return scene && mission(`Find what people ask for: ${scene.title.en}`, `/place/${name}`, explored(`scene:${name}`), scene.tasks.length); }
    case 'place': { const place = countries.find((c) => c.id === name); return place && mission(`Find out how people talk in ${place.name.en}`, `/world/${name}`, explored(`place:${name}`), place.challenge.length); }
    default: return undefined;
  }
}
