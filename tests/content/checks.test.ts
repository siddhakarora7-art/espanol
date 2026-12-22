import { describe, expect, it } from 'vitest';
import { checkLesson } from '../../src/content/checks.ts';
import { coverage } from '../../src/content/coverage.ts';
import type { DayLesson, Exercise } from '../../src/content/schema.ts';
import { parseWords } from '../../src/content/words.ts';
import { syllabus, validLesson } from './fixture.ts';

const messages = (change: (lesson: DayLesson) => void) => {
  const lesson = validLesson();
  change(lesson);
  return checkLesson(lesson, syllabus).map((p) => `${p.where}: ${p.message}`).join('\n');
};
const put = (exercise: Partial<Exercise> & { type: string }) =>
  messages((l) => { l.quiz[0] = { id: 'q1', why: 'w', ...exercise } as Exercise; });

describe('parseWords', () => {
  it('reads gender from the article and verbs from the infinitive', () => {
    const [a, b, c, d, e] = parseWords(
      'la mesa=table; el agua (f)=water; levantarse=to get up; el estudiante, la estudiante=student; '
      + 'rojo=red:adj', 'home');
    expect(a).toMatchObject({ id: 'la-mesa', pos: 'noun', gender: 'f', en: 'table' });
    expect(b).toMatchObject({ id: 'el-agua', es: 'el agua', pos: 'noun', gender: 'f' });
    expect(c).toMatchObject({ id: 'levantarse', pos: 'verb' });
    expect(d).toMatchObject({ pos: 'noun', gender: 'mf' });
    expect(e).toMatchObject({ pos: 'adj' });
  });

  it('refuses an entry without a part of speech', () => {
    expect(() => parseWords('rojo=red', 'home')).toThrow(/rojo/);
  });
});

describe('checkLesson', () => {
  it('accepts a valid lesson', () => {
    expect(checkLesson(validLesson(), syllabus)).toEqual([]);
  });

  it('rejects a missing block', () => {
    expect(messages((l) => { delete (l as Partial<DayLesson>).reading; })).toMatch(/reading/);
  });

  it('rejects an answer outside the options', () => {
    expect(put({ type: 'choice', prompt: 'p', options: ['a', 'b'], answer: 2 }))
      .toMatch(/answer 2 is not one of the 2 options/);
  });

  it('rejects options that read the same', () => {
    expect(put({ type: 'choice', prompt: 'p', options: ['Sí', 'sí '], answer: 0 })).toMatch(/same option/);
  });

  it('rejects feedback for an option that does not exist', () => {
    expect(put({ type: 'choice', prompt: 'p', options: ['a', 'b'], answer: 0, whyWrong: { c: 'x' } }))
      .toMatch(/"c"/);
  });

  it.each(['Yo compro.', 'Yo ___ un ___.'])('rejects a gap sentence like "%s"', (sentence) => {
    expect(put({ type: 'gap', sentence, en: 'x', accepted: ['a'] })).toMatch(/exactly one blank/);
  });

  it('rejects a verb answer that disagrees with the conjugator', () => {
    expect(put({
      type: 'gap', sentence: 'Yo ___.', en: 'x', accepted: ['compra'],
      verb: { inf: 'comprar', tense: 'present', person: 'yo' },
    })).toMatch(/should be "compro"/);
  });

  it('rejects a word-order answer that uses other words', () => {
    expect(put({ type: 'order', en: 'x', words: ['leo', 'un', 'libro'], accepted: ['Leo el libro.'] }))
      .toMatch(/does not use the given words/);
  });

  it('rejects an unknown verb', () => {
    expect(put({ type: 'conjugate', inf: 'florpar', tense: 'present', person: 'yo' })).toMatch(/florpar/);
  });

  it('rejects a tense that has not been taught', () => {
    expect(put({ type: 'conjugate', inf: 'comprar', tense: 'preterite', person: 'yo' }))
      .toMatch(/preterite has not been taught/);
  });

  it('rejects a correction that changes nothing', () => {
    expect(put({ type: 'correct', given: 'Leo.', en: 'x', accepted: ['leo'] })).toMatch(/already correct/);
  });

  it('rejects matching pairs with a repeated side', () => {
    expect(put({ type: 'match', prompt: 'p', pairs: [['a', '1'], ['b', '1'], ['c', '3'], ['d', '4']] }))
      .toMatch(/more than one match/);
  });

  it('rejects matching articles that fit the same noun', () => {
    expect(put({ type: 'match', prompt: 'x', pairs: [['el', 'libro'], ['un', 'lápiz'], ['la', 'mesa'], ['las', 'casas']] }))
      .toContain('more than one match is right');
  });

  it('rejects a passage or a recording with an untaught word', () => {
    const base = { type: 'choice' as const, prompt: 'x', options: ['a', 'b'], answer: 0 };
    expect(put({ ...base, passage: 'Una casa cara.' })).toContain('not been taught: cara');
    expect(put({ ...base, audio: 'Una casa cara.' })).toContain('not been taught: cara');
  });

  it('rejects a completed gap that needs an untaught word', () => {
    expect(put({ type: 'gap', sentence: 'La ___ cara.', en: 'x', accepted: ['casa'] })).toContain('not been taught: cara');
  });

  it('rejects a lesson that practises nothing from earlier days', () => {
    const later = structuredClone(syllabus);
    later.days[0]!.revisits = ['articles'];
    const lesson = validLesson();
    const found = () => checkLesson(lesson, later).map((p) => p.message).join();
    expect(found()).toContain('practises nothing from earlier days');
    lesson.quiz[0] = { ...lesson.quiz[0]!, concepts: ['articles'] };
    expect(found()).toBe('');
  });

  it('holds a checkpoint to enough questions in every skill', () => {
    const later = structuredClone(syllabus);
    Object.assign(later.days[0]!, { kind: 'checkpoint', revisits: ['articles'] });
    const found = checkLesson(validLesson(), later).map((p) => p.message).join();
    expect(found).toContain('has 6 questions, expected at least 20');
    expect(found).toContain('has only 0 reading questions');
    expect(found).toContain('never tests "articles"');
  });

  it('rejects a Spanish answer that needs an untaught word', () => {
    expect(put({ type: 'translate', to: 'es', prompt: 'the cloud', accepted: ['la nube'] })).toMatch(/nube/);
  });

  it('rejects repeated exercise ids', () => {
    expect(messages((l) => { l.quiz[1]!.id = l.quiz[0]!.id; })).toMatch(/used twice/);
  });

  it('rejects vocabulary that differs from the syllabus', () => {
    const result = messages((l) => { l.vocabulary.items[0]!.word = 'la silla'; });
    expect(result).toMatch(/"la silla" is not in the syllabus/);
    expect(result).toMatch(/"la mesa" is missing/);
  });

  it('rejects an example without its word', () => {
    expect(messages((l) => { l.vocabulary.items[0]!.example.es = 'Leo un libro.'; }))
      .toMatch(/does not contain "la mesa"/);
  });

  it('rejects a speaker without a voice', () => {
    expect(messages((l) => { l.listening.lines[0]!.who = 'Luis'; })).toMatch(/Luis/);
  });

  it('rejects a text with too many unexplained words', () => {
    expect(messages((l) => { l.reading.glosses = {}; l.reading.paragraphs[0]!.es = 'La nube flota en el cielo.'; }))
      .toMatch(/nube, flota, cielo/);
  });
});

describe('coverage', () => {
  it('knows inflected forms of taught words', () => {
    expect(coverage('Compramos las mesas rojas y los lápices.', 1, syllabus)).toEqual({ known: 1, unknown: [] });
  });

  it('knows a tense only from the day it is taught', () => {
    expect(coverage('Compré un libro.', 1, syllabus).unknown).toEqual(['compré']);
    expect(coverage('Compré un libro.', 2, syllabus).unknown).toEqual([]);
  });

  it('ignores names and numbers', () => {
    expect(coverage('Lucía compra 3 libros en Bogotá. Bogotá, por favor.', 1, syllabus).unknown).toEqual([]);
  });
});
