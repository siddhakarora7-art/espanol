import 'fake-indexeddb/auto';
import { afterEach, describe, expect, it } from 'vitest';
import { syllabus } from '../../content/syllabus/index.ts';
import { exercisesOf } from '../../src/content/exercises.ts';
import { niceTop } from '../../src/design/charts.tsx';
import { isSpanish, lookUp } from '../../src/engine/language.ts';
import { cardId, newCard } from '../../src/engine/memory.ts';
import { db } from '../../src/services/db.ts';
import { loadLesson } from '../../src/services/lessons.ts';
import { nextReview, practiceOn, recallOf } from '../../src/services/review.ts';
import { history } from '../e2e/history.ts';

afterEach(async () => { await Promise.all(db.tables.map((t) => t.clear())); });

/** Saves the records of someone who studied `days` days, `ago` days before now. */
async function studied(days: number, ago = 0) {
  const past = history(days, Date.now() - ago * 86_400_000);
  await Promise.all([db.lessonProgress.bulkPut(past.lessonProgress), db.cards.bulkPut(past.cards), db.attempts.bulkAdd(past.attempts)]);
  return past;
}

describe('review', () => {
  it('has nothing for someone who has not started', async () => {
    expect(await nextReview(20)).toEqual([]);
  });

  it('keeps to the limit after a month away, and leaves out what the lesson is about to teach', async () => {
    await studied(10, 30);
    const all = await nextReview(500);
    expect(all.length).toBeGreaterThan(20);
    const items = await nextReview(20, new Set([all[0]!.card!.ref]));
    expect(items).toHaveLength(20);
    expect(items.map((x) => x.key)).not.toContain(all[0]!.key);
  });

  it('asks about grammar only with exercises on that grammar, from days you have opened', async () => {
    await studied(6);
    for (const concept of syllabus.days[2]!.introduces) {
      const items = await practiceOn(concept);
      expect(items.length, concept).toBeGreaterThan(0);
      for (const x of items) {
        if (x.kind !== 'exercise') throw new Error('Expected an exercise');
        expect(x.facts.concepts).toContain(concept);
        expect(x.plan.day).toBeLessThanOrEqual(6);
      }
    }
  });

  it('can practise every grammar topic taught so far', async () => {
    await studied(20);
    const topics = [...new Set(syllabus.days.slice(0, 20).flatMap((d) => d.introduces))];
    const empty = [];
    for (const topic of topics) if (!(await practiceOn(topic)).length) empty.push(topic);
    expect(empty).toEqual([]);
    // Slow in the pretend database these tests use, not in a browser.
  }, 30_000);

  it('accepts either half of a word with two forms when you write it', async () => {
    await db.lessonProgress.put({ day: 2, startedAt: 1, step: 'finish', activeSeconds: 0 });
    await db.cards.put({ ...newCard('word', 'el amigo, la amiga', 0, 'produce'), due: 0 });
    const [item] = await nextReview(5);
    expect(item!.key).toBe(cardId('word', 'el amigo, la amiga', 'produce'));
    expect(item).toMatchObject({ exercise: { prompt: 'friend', accepted: expect.arrayContaining(['el amigo', 'la amiga']) } });
  });

  it('recalls each of today’s words once', async () => {
    const lesson = await loadLesson(3);
    const now = Date.now();
    await db.cards.bulkPut(lesson.vocabulary.items.map((v) => newCard('word', v.word, now)));
    expect(await recallOf(lesson, now)).toHaveLength(lesson.vocabulary.items.length);
    await db.cards.update(cardId('word', lesson.vocabulary.items[0]!.word), { lastReview: now + 5 });
    expect(await recallOf(lesson, now)).toHaveLength(lesson.vocabulary.items.length - 1);
  });
});

describe('looking words up', () => {
  it('finds the word behind its forms', () => {
    expect(lookUp('ventanas')?.es).toBe('la ventana');
    expect(lookUp('hablamos')?.es).toBe('hablar');
    expect(lookUp('Mexicana')?.es).toBe('mexicano');
    expect(lookUp('correo')?.es).toBe('el correo electrónico');
    expect(lookUp('de')?.en).toBeTruthy();
    expect(lookUp('xyz')).toBeUndefined();
  });

  it('explains every word in the written conversations and texts', async () => {
    const unknown = new Set<string>();
    let total = 0;
    for (let day = 1; day <= 20; day++) {
      const { listening, reading } = await loadLesson(day);
      const own = new Set(Object.keys({ ...listening.glosses, ...reading.glosses }).map((w) => w.toLowerCase()));
      for (const text of [...listening.lines, ...reading.paragraphs]) for (const word of text.es.match(/\p{L}+/gu) ?? []) {
        // Names need no explanation.
        if (/^\p{Lu}/u.test(word) || word === 'mateo') continue;
        total++;
        if (!own.has(word) && !lookUp(word)) unknown.add(`${day}: ${word}`);
      }
    }
    expect(total).toBeGreaterThan(1000);
    expect([...unknown]).toEqual([]);
  });

  it('tells Spanish options from English ones', async () => {
    expect(isSpanish(['la casa', 'el perro'])).toBe(true);
    expect(isSpanish(['the house', 'the dog'])).toBe(false);
    for (let day = 1; day <= 20; day++) for (const { exercise: e } of exercisesOf(await loadLesson(day))) if (e.type === 'match') {
      // Names, cities and figures belong to neither language.
      if (['3 l3', '8 l1'].includes(`${day} ${e.id}`)) continue;
      expect([isSpanish(e.pairs.map(([a]) => a)), isSpanish(e.pairs.map(([, b]) => b))].some(Boolean), `Day ${day}, ${e.id}`).toBe(true);
    }
  });
});

it('gives charts a round top that fits the data', () => {
  expect([0, 1, 3, 70, 168, 192, 1000, 1152].map(niceTop)).toEqual([2, 2, 4, 80, 200, 200, 1000, 2000]);
});
