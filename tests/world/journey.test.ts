import { describe, expect, it } from 'vitest';
import { countries } from '../../content/countries/index.ts';
import { talks } from '../../content/talks/index.ts';
import type { LessonProgress } from '../../src/engine/course.ts';
import { newCard, review } from '../../src/engine/memory.ts';
import type { Attempt } from '../../src/engine/skills.ts';
import { numberWord } from '../../src/language/numbers.ts';
import { journeyOf, levelOf, pointsFor, type Lived, type TalkResult } from '../../src/world/journey.ts';
import { chooseMissions, describeMission, type Now } from '../../src/world/missions.ts';
import { history } from '../e2e/history.ts';

const DAY = 86_400_000;
const NOW = new Date(2026, 4, 5, 18).getTime();
const nothing: Lived = { attempts: [], cards: [], assessments: [], spoken: [], writings: [], talks: [] };
const attempt = (change: Partial<Attempt> = {}): Attempt => ({ at: NOW, day: 1, key: 'g1', sitting: 'lesson', skill: 'grammar', concepts: [], cefr: 'A1', produce: false, result: 'right', ...change });
const said = (change: Partial<TalkResult> = {}): TalkResult => ({ at: NOW, talk: 'coffee', ending: 'x', hints: 0, replies: 8, polite: 1, clear: 1, ...change });
const day = (n: number): LessonProgress => ({ day: n, startedAt: 1, completedAt: 2, step: 'finish', activeSeconds: 1 });

describe('experience', () => {
  it('starts at nothing, and stays there however often the app is opened', () => {
    expect(journeyOf(nothing)).toMatchObject({ xp: 0, level: 1, into: 0 });
    expect(journeyOf(nothing).badges.every((b) => b.have === 0)).toBe(true);
  });
  it('is worth more for Spanish you produced', () => {
    expect(pointsFor([attempt(), attempt({ key: 'g2', produce: true })])).toEqual([5, 10]);
  });
  it('comes once for each question, and never from a second go', () => {
    expect(pointsFor([attempt({ result: 'wrong' }), attempt({ sitting: 'again' }), attempt({ at: NOW + DAY }), attempt({ at: NOW + 2 * DAY })])).toEqual([0, 0, 5, 0]);
  });
  it('grows with the time you remembered something for', () => {
    const recalled = [0, 1, 8, 40].map((d) => attempt({ at: NOW + d * DAY, sitting: 'review', key: 'word:hola' }));
    expect(pointsFor(recalled)).toEqual([0, 5, 15, 30]);
    // Reviewing again a minute later proves nothing.
    expect(pointsFor([recalled[1]!, { ...recalled[1]!, at: NOW + DAY + 60_000 }])).toEqual([0, 0]);
  });
  it('counts only the first answer about a country, because the right one is then shown', () => {
    expect(pointsFor([attempt({ sitting: 'explore', key: 'place:mexico-0', result: 'wrong' }), attempt({ sitting: 'explore', key: 'place:mexico-0' })])).toEqual([0, 0]);
  });
  it('counts each ending of a conversation once, at its best', () => {
    expect(journeyOf({ ...nothing, talks: [said({ hints: 3 }), said(), said({ ending: 'y', hints: 1 })] }).xp).toBe(30);
  });
  it('counts an assessment at its best', () => {
    const scores = (right: number) => [{ skill: 'grammar' as const, right, of: 10 }];
    expect(journeyOf({ ...nothing, assessments: [{ day: 5, at: 1, scores: scores(4) }, { day: 5, at: 2, scores: scores(9) }, { day: 20, at: 3, scores: scores(5) }] }).xp).toBe(190);
  });
  it('fills levels one after another', () => {
    expect([0, 99, 100, 299, 300].map((xp) => levelOf(xp).level)).toEqual([1, 1, 2, 2, 3]);
    expect(levelOf(150)).toEqual({ level: 2, into: 50, span: 200 });
    const whole = journeyOf({ ...nothing, ...history(120, NOW) });
    expect(whole.level).toBeGreaterThan(20);
    expect(whole.level).toBeLessThan(99);
  });
});

describe('cards and badges', () => {
  it('collects a word once you know it a week later', () => {
    let card = review(newCard('word', 'hola', NOW), 'good', NOW);
    card = review(card, 'good', NOW + 3 * DAY);
    expect(journeyOf({ ...nothing, cards: [card] }).collected.size).toBe(0);
    card = review(card, 'again', NOW + 12 * DAY);
    expect(journeyOf({ ...nothing, cards: [card] }).collected.size).toBe(0);
    card = review(card, 'good', NOW + 20 * DAY);
    expect(journeyOf({ ...nothing, cards: [card] }).collected).toEqual(new Set(['hola']));
  });
  it('keeps a collected word after you forget it', () => {
    let card = review(newCard('word', 'hola', NOW), 'good', NOW);
    card = review(review(card, 'good', NOW + 8 * DAY), 'again', NOW + 30 * DAY);
    expect(journeyOf({ ...nothing, cards: [card] }).collected.size).toBe(1);
  });
  it('gives a conversation’s badge for a great ending without any English', () => {
    const talk = talks.find((t) => t.id === 'coffee')!;
    const great = Object.values(talk.endings).find((e) => e.outcome === 'great')!.id, rough = Object.values(talk.endings).find((e) => e.outcome === 'rough')!.id;
    const earned = (...talks: TalkResult[]) => journeyOf({ ...nothing, talks }).badges.find((b) => b.id === 'talk-coffee')!.have;
    expect([earned(said({ ending: great, hints: 1 })), earned(said({ ending: rough })), earned(said({ ending: great }))]).toEqual([0, 0, 1]);
  });
  it('gives a final’s badge only when every skill passes', () => {
    const final = (right: number) => journeyOf({ ...nothing, assessments: [{ day: 20, at: 1, scores: [{ skill: 'grammar', right: 9, of: 10 }, { skill: 'reading', right, of: 10 }] }] }).badges.find((b) => b.id === 'final-1')!.have;
    expect([final(6), final(7)]).toEqual([0, 1]);
  });
  it('has no two badges alike', () => {
    const { badges } = journeyOf(nothing);
    expect(new Set(badges.map((b) => b.id)).size).toBe(badges.length);
    expect(new Set(badges.map((b) => b.name)).size).toBe(badges.length);
  });
});

describe('missions', () => {
  const now = (change: Partial<Now> = {}): Now => ({ summary: { weak: [], next: 1, done: 0 }, journey: { endings: new Map(), explored: new Map() }, due: 0, progress: [], isWritten: (d) => d <= 20, now: NOW, ...change });
  it('suggests only the first day to someone new', () => { expect(chooseMissions(now())).toEqual(['day:1']); });
  it('puts reviews and weak topics first, and never offers more than three', () => {
    const list = chooseMissions(now({ due: 30, summary: { weak: [{ concept: 'greetings', wrong: 5, of: 10 }], next: 13, done: 12 }, progress: Array.from({ length: 12 }, (_, i) => day(i + 1)) }));
    expect(list).toHaveLength(3);
    expect(list.slice(0, 2)).toEqual(['review', 'day:13']);
  });
  it('offers only places you have reached, and lessons that are written', () => {
    const list = chooseMissions(now({ summary: { weak: [], next: 21, done: 20 }, progress: Array.from({ length: 20 }, (_, i) => day(i + 1)) }));
    expect(list.length).toBe(3);
    expect(list.join()).not.toContain('day:');
    for (const id of list) if (id.startsWith('place:')) expect(countries.find((c) => id.endsWith(c.id))!.day).toBeLessThanOrEqual(20);
  });
  it('changes from one day to the next', () => {
    const progress = Array.from({ length: 20 }, (_, i) => day(i + 1));
    const days = Array.from({ length: 6 }, (_, i) => chooseMissions(now({ now: NOW + i * DAY, summary: { weak: [], next: 21, done: 20 }, progress })).join());
    expect(new Set(days).size).toBeGreaterThan(1);
  });
  it('counts only what you did today', () => {
    const lived = { attempts: [attempt({ sitting: 'review', key: 'word:hola' }), attempt({ sitting: 'review', key: 'word:sí', at: NOW - DAY }), attempt({ sitting: 'review', key: 'word:no', result: 'wrong' })], spoken: [], talks: [said()] };
    expect(describeMission('review', lived, [], NOW)).toMatchObject({ have: 1, of: 10 });
    expect(describeMission('talk:coffee', lived, [], NOW)).toMatchObject({ have: 1, of: 1 });
    expect(describeMission('talk:coffee', lived, [], NOW + DAY)).toMatchObject({ have: 0 });
    expect(describeMission('talk:nowhere', lived, [], NOW)).toBeUndefined();
  });
});

it('counts in Spanish', () => {
  expect([1, 16, 22, 30, 34, 99, 100].map(numberWord)).toEqual(['uno', 'dieciséis', 'veintidós', 'treinta', 'treinta y cuatro', 'noventa y nueve', '100']);
});
