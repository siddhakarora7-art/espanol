import { describe, expect, it } from 'vitest';
import { choice, fix, gap, hear, match, order, toEn, toEs, verb } from '../../content/author.ts';
import { syllabus } from '../../content/syllabus/index.ts';
import { exercisesOf } from '../../src/content/exercises.ts';
import { loadLessons } from '../../src/content/load-lessons.ts';
import { acceptedAnswers, check, compare } from '../../src/engine/answers.ts';
import { nextDay, skippedDays } from '../../src/engine/course.ts';
import { dateKey, daysBetween, lastDates } from '../../src/engine/dates.ts';
import { isDue, isLearned, isRetained, newCard, pickReview, readyToProduce, recallChance, review, type ReviewCard } from '../../src/engine/memory.ts';
import { statusOf, weakAreas, type Attempt } from '../../src/engine/skills.ts';
import { factsOf, SECTIONS, stepsOf } from '../../src/engine/steps.ts';
import { passed, recommend, scoresOf, summarise, type Saved } from '../../src/engine/summary.ts';

const DAY = 86_400_000;
const T0 = new Date(2026, 0, 5, 18).getTime();
const lessons = await loadLessons();

describe('answers', () => {
  const es = toEs('t1', 'How are you?', ['¿Cómo estás?', '¿Cómo está usted?'], 'x');
  it('ignores capitals, punctuation and spacing', () => {
    for (const given of ['¿Cómo estás?', 'cómo estás', '  CÓMO   ESTÁS! ']) expect(check(es, given).result).toBe('right');
    expect(check(es, 'cómo está usted')).toEqual({ result: 'right', expected: '¿Cómo está usted?' });
  });
  it('calls a missing accent or tilde nearly, and says which', () => {
    expect(check(es, 'como estas')).toMatchObject({ result: 'nearly', expected: '¿Cómo estás?', note: expect.stringContaining('accent') });
    expect(check(hear('d1', 'el señor', 'the gentleman', 'x'), 'el senor')).toMatchObject({ result: 'nearly', note: expect.stringContaining('ñ') });
    expect(check(toEs('t', 'x', ['el año'], 'x'), 'el ano')).toMatchObject({ result: 'nearly' });
  });
  it('does not forgive a wrong ending', () => {
    expect(check(gap('g1', 'Yo ___.', 'I speak.', 'hablo', 'x'), 'habla').result).toBe('wrong');
    expect(check(es, '').result).toBe('wrong');
  });
  it('explains a wrong answer the lesson expected', () => {
    const e = gap('g1', 'Hola, ___ llamo Mateo.', 'x', 'me', 'x', { whyWrong: { te: 'te goes with llamas.' } });
    expect(check(e, ' Te ')).toEqual({ result: 'wrong', expected: 'me', note: 'te goes with llamas.' });
  });
  it('accepts contractions, numerals and spelling variants in English', () => {
    const e = toEn('t', 'x', ["I'm eight and I don't like that color."], 'x');
    for (const given of ['I am 8 and I do not like that colour', 'I’m eight and I don’t like that color']) expect(check(e, given).result).toBe('right');
    expect(check(toEn('t', 'x', ['What is her name?'], 'x'), "what's her name").result).toBe('right');
    expect(check(toEn('t', 'x', ['the house'], 'x'), 'the horse').result).toBe('wrong');
  });
  it('shows the accepted answer closest to yours', () => {
    expect(check(es, 'cómo es usted').expected).toBe('¿Cómo está usted?');
  });
  it('checks choices, word order, corrections, pairs and verb forms', () => {
    const c = choice('c1', 'x', 'yes', ['no', 'maybe'], 'x');
    expect(c.type === 'choice' && check(c, c.answer).result).toBe('right');
    expect(c.type === 'choice' && check(c, (c.answer + 1) % 3).result).toBe('wrong');
    expect(check(order('o1', 'x', ['¿Cómo se llama la señora?'], 'x'), 'cómo se llama la señora').result).toBe('right');
    expect(check(fix('f1', 'Me llamas Ana.', 'x', 'Me llamo Ana.', 'x'), 'Me llamas Ana.').result).toBe('wrong');
    const m = match('m1', 'x', [['a', 'b'], ['c', 'd'], ['e', 'f'], ['g', 'h']], 'x');
    expect([0, 1, 2].map((n) => check(m, n).result)).toEqual(['right', 'nearly', 'wrong']);
    const v = verb('v1', 'hablar', 'present', 'el', 'x');
    for (const given of ['habla', 'ella habla', 'usted habla']) expect(check(v, given).result).toBe('right');
    expect(check(v, 'yo habla').result).toBe('wrong');
  });
  it('accepts every answer the written lessons list, and never the uncorrected sentence', () => {
    let checked = 0;
    for (const { lesson } of lessons) for (const { exercise: e } of exercisesOf(lesson)) {
      for (const answer of acceptedAnswers(e)) {
        if (e.type === 'choice' || e.type === 'truefalse') continue;
        expect(check(e, answer).result, `day ${lesson.day} ${e.id}`).toBe('right');
        checked++;
      }
      // Some repairs are only an accent, which is "nearly" by design, but none may be "right".
      if (e.type === 'correct') expect(check(e, e.given).result, `day ${lesson.day} ${e.id}`).not.toBe('right');
    }
    expect(checked).toBeGreaterThan(400);
  });
  it('marks the words that differ', () => {
    expect(compare('Me llamas Ana', 'Me llamo Ana.').map((w) => w.ok)).toEqual([true, false, true]);
    expect(compare('llamo Ana', 'Me llamo Ana.').map((w) => w.ok)).toEqual([false, true, true]);
    expect(compare('', 'Hola, Ana.').map((w) => w.ok)).toEqual([false, false]);
  });
});

describe('lesson steps', () => {
  it('gives every written day all its sections, with unique ids', () => {
    for (const { lesson } of lessons) {
      const plan = syllabus.days[lesson.day - 1]!;
      const steps = stepsOf(lesson, plan);
      expect(new Set(steps.map((s) => s.id)).size).toBe(steps.length);
      expect([...new Set(steps.map((s) => s.section))]).toEqual([...SECTIONS]);
      expect(steps.filter((s) => s.kind === 'exercise')).toHaveLength(exercisesOf(lesson).length);
      expect(steps.at(-1)!.kind).toBe('finish');
      expect(steps.some((s) => s.kind === 'results')).toBe(plan.kind !== 'lesson');
    }
  });
  it('knows what an answer is evidence of', () => {
    const plan = syllabus.days[1]!;
    const e = gap('g1', '___', 'x', 'me', 'x');
    expect(factsOf(e, 'grammar', plan)).toMatchObject({ skill: 'grammar', concepts: plan.introduces, produce: true, cefr: 'A1' });
    expect(factsOf(choice('l1', 'x', 'a', ['b'], 'x'), 'listening', plan)).toMatchObject({ skill: 'listening', concepts: [], produce: false });
    expect(factsOf(toEn('q1', 'x', ['y'], 'x', { skill: 'vocabulary' }), 'quiz', plan)).toMatchObject({ skill: 'vocabulary', produce: false });
  });
});

const after = (card: ReviewCard, ...grades: ['again' | 'hard' | 'good', number][]) => grades.reduce((c, [grade, days]) => review(c, grade, T0 + days * DAY), card);

describe('memory', () => {
  const fresh = newCard('word', 'hola', T0);
  it('waits longer after each success and less after forgetting', () => {
    const once = review(fresh, 'good', T0);
    const twice = review(once, 'good', once.due);
    const forgot = review(twice, 'again', twice.due);
    expect(once.due).toBe(T0 + DAY);
    expect(once.scheduledDays).toBe(1);
    expect(twice.scheduledDays).toBeGreaterThan(once.scheduledDays * 2);
    expect(forgot.scheduledDays).toBeLessThan(twice.scheduledDays);
    expect(recallChance(once, T0)).toBeGreaterThan(recallChance(once, T0 + 30 * DAY));
  });
  it('counts a word as learned only after two different days', () => {
    expect(isLearned(after(fresh, ['good', 0], ['good', 0.05]))).toBe(false);
    expect(isLearned(after(fresh, ['good', 0], ['again', 3]))).toBe(false);
    expect(isLearned(after(fresh, ['good', 0], ['hard', 3]))).toBe(true);
  });
  it('counts a word as retained only after three weeks away, and lets it lapse', () => {
    const card = after(fresh, ['good', 0], ['good', 3], ['good', 17], ['good', 40]);
    expect(isRetained(card, T0 + 40 * DAY)).toBe(true);
    expect(isRetained(card, T0 + 4000 * DAY)).toBe(false);
    expect(isRetained(after(fresh, ['good', 0], ['good', 3], ['good', 17]), T0 + 17 * DAY)).toBe(false);
  });
  it('asks for production once recognition is stable', () => {
    expect(readyToProduce(after(fresh, ['good', 0]))).toBe(false);
    expect(readyToProduce(after(fresh, ['good', 0], ['good', 3]))).toBe(true);
  });
  it('is due all day on its date', () => {
    const card = { ...fresh, due: new Date(2026, 0, 8, 23, 30).getTime() };
    expect(isDue(card, new Date(2026, 0, 8, 0, 5).getTime())).toBe(true);
    expect(isDue(card, new Date(2026, 0, 7, 23, 59).getTime())).toBe(false);
  });
  it('survives a device clock that goes backwards', () => {
    const card = review(review(fresh, 'good', T0), 'good', T0 - 5 * DAY);
    expect(Number.isFinite(card.due) && card.due > T0).toBe(true);
  });
  it('caps a session, starts with what can still be saved, and never pairs a word with itself', () => {
    const cards = Array.from({ length: 60 }, (_, i) => review(newCard('word', `w${i}`, T0), i % 2 ? 'good' : 'again', T0 + i * 3600_000));
    const now = T0 + 90 * DAY;
    const chosen = pickReview([...cards, { ...cards[0]!, id: 'word:w0:produce', mode: 'produce' }], now, 20);
    expect(chosen).toHaveLength(20);
    const chances = chosen.map((c) => recallChance(c, now));
    expect(chances).toEqual([...chances].sort((a, b) => b - a));
    expect(new Set(pickReview([...cards.slice(0, 3), { ...cards[0]!, id: 'word:w0:produce', mode: 'produce' }], now, 20).map((c) => c.ref)).size).toBe(3);
  });
  it('brings weak grammar back early, but not twice in a day', () => {
    const concept = review(newCard('concept', 'gender', T0), 'good', T0);
    expect(pickReview([concept], T0 + DAY, 8, new Set(['gender']))).toHaveLength(1);
    expect(pickReview([concept], T0 + 3600_000, 8, new Set(['gender']))).toHaveLength(0);
    expect(pickReview([concept], T0 + DAY, 8)).toHaveLength(0);
  });
});

const attempt = (at: number, result: Attempt['result'], extra: Partial<Attempt> = {}): Attempt => ({ at, day: 1, key: 'g1', sitting: 'lesson', skill: 'grammar', concepts: ['gender'], cefr: 'A1', produce: true, result, ...extra });
const run = (n: number, wrong: number, days: number, extra: Partial<Attempt> = {}) => Array.from({ length: n }, (_, i) => attempt(T0 + (i * days * DAY) / (n - 1), i < wrong ? 'wrong' : 'right', extra));

describe('skill status', () => {
  it('needs eight answers before it says anything', () => {
    expect(statusOf(run(7, 0, 10), true)).toBe('not-shown');
    expect(statusOf(run(8, 0, 10), true)).toBe('developing');
  });
  it('calls a skill mastered only on 17 of the last 20, a week apart, including production', () => {
    expect(statusOf(run(20, 0, 10), true)).toBe('mastered');
    expect(statusOf(run(20, 3, 12), true)).toBe('mastered');
    expect(statusOf(run(20, 4, 12), true)).toBe('developing');
    expect(statusOf(run(20, 0, 2), true)).toBe('developing');
    expect(statusOf(run(20, 0, 10, { produce: false }), true)).toBe('developing');
    expect(statusOf(run(20, 0, 10, { produce: false }), false)).toBe('mastered');
  });
  it('lapses when later answers fall', () => {
    expect(statusOf([...run(20, 0, 10), ...Array.from({ length: 5 }, (_, i) => attempt(T0 + (11 + i) * DAY, 'wrong'))], true)).toBe('developing');
  });
  it('finds the weakest areas from recent answers only, ignoring second goes', () => {
    const list = [...run(10, 10, 1, { concepts: ['old'] }), ...run(10, 0, 1, { concepts: ['old'] }), ...run(6, 3, 1, { concepts: ['weak'] }), ...run(3, 3, 1, { concepts: ['few'] }), ...run(9, 9, 1, { concepts: ['again'], sitting: 'again' })];
    expect(weakAreas(list)).toEqual([{ concept: 'weak', wrong: 3, of: 6 }]);
  });
});

const nothing: Saved = { progress: [], attempts: [], cards: [], time: [], spoken: [], writings: [], assessments: [] };

describe('summary', () => {
  it('claims nothing for a new learner', () => {
    const s = summarise(nothing, T0);
    expect(s).toMatchObject({ done: 0, next: 1, seconds: 0, words: { met: 0, learned: 0, retained: 0 }, growth: [], weak: [], recommended: { do: 'start', day: 1 } });
    expect(s.skills.every((x) => x.of === 0 && x.status === 'not-shown')).toBe(true);
  });
  it('counts a word once, however many cards it has', () => {
    const a = after(newCard('word', 'hola', T0), ['good', 0], ['good', 3]);
    const s = summarise({ ...nothing, cards: [a, newCard('word', 'hola', T0 + 3 * DAY, 'produce'), newCard('word', 'no', T0 + DAY), newCard('concept', 'gender', T0)] }, T0 + 3 * DAY);
    expect(s.words).toEqual({ met: 2, learned: 1, retained: 0 });
    expect(s.growth).toEqual([{ date: '2026-01-05', met: 1, learned: 0 }, { date: '2026-01-06', met: 2, learned: 0 }, { date: '2026-01-08', met: 2, learned: 1 }]);
  });
  it('recommends the open lesson, then a review, then a weak spot, then the next day', () => {
    const open = { day: 4, startedAt: T0, step: 'g3', activeSeconds: 5 };
    const due = Array.from({ length: 20 }, (_, i) => newCard('word', `w${i}`, T0));
    const weak = [{ concept: 'gender', wrong: 5, of: 10 }];
    expect(recommend([open], due, weak, T0)).toEqual({ do: 'continue', day: 4 });
    expect(recommend([], due, weak, T0)).toEqual({ do: 'review', cards: 20 });
    expect(recommend([], due.slice(1), weak, T0)).toEqual({ do: 'practise', concept: 'gender' });
    expect(recommend([], due.slice(1), [{ concept: 'gender', wrong: 4, of: 10 }], T0)).toEqual({ do: 'start', day: 1 });
  });
  it('moves past skipped days without calling them done', () => {
    const progress = Array.from({ length: 19 }, (_, i) => ({ day: i + 1, startedAt: 1, step: '', activeSeconds: 0, skippedAt: 5 }));
    expect(nextDay(new Set([20]), skippedDays(progress))).toBe(21);
    expect(summarise({ ...nothing, progress }, T0)).toMatchObject({ done: 0, next: 20 });
  });
  it('passes a final only when every skill reaches 70%', () => {
    const s = scoresOf([...run(10, 3, 1), ...run(4, 1, 1, { skill: 'reading' })]);
    expect(s).toEqual([{ skill: 'grammar', right: 7, of: 10 }, { skill: 'reading', right: 3, of: 4 }]);
    expect(passed(s)).toBe(true);
    expect(passed([...s, { skill: 'listening', right: 2, of: 3 }])).toBe(false);
    expect(passed([])).toBe(false);
  });
});

describe('dates', () => {
  it('counts calendar days across a clock change and lists dates in order', () => {
    expect(daysBetween(new Date(2026, 2, 7, 23, 50).getTime(), new Date(2026, 2, 9, 0, 10).getTime())).toBe(2);
    expect(dateKey(new Date(2026, 0, 5, 0, 1).getTime())).toBe('2026-01-05');
    expect(lastDates(3, new Date(2026, 2, 1, 1).getTime())).toEqual(['2026-02-27', '2026-02-28', '2026-03-01']);
  });
});
