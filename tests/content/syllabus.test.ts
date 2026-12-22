import { describe, expect, it } from 'vitest';
import { syllabus } from '../../content/syllabus/index.ts';
import { checkSyllabus } from '../../src/content/checks.ts';
import type { Syllabus } from '../../src/content/syllabus-types.ts';

describe('the 120-day syllabus', () => {
  it('passes every structural check', () => {
    expect(checkSyllabus(syllabus).map((p) => `${p.where}: ${p.message}`)).toEqual([]);
  });

  it('teaches 1,152 different words over 96 lessons', () => {
    const words = syllabus.days.flatMap((d) => d.words.map((w) => w.id));
    expect(new Set(words).size).toBe(1152);
  });

  it('never describes two days in the same way', () => {
    for (const key of ['listening', 'speaking', 'reading', 'writing', 'realLife'] as const) {
      const texts = syllabus.days.map((d) => d[key]);
      expect(new Set(texts).size, key).toBe(120);
    }
    expect(new Set(syllabus.days.map((d) => d.title.es)).size).toBe(120);
  });

  it('brings every grammar concept back at least once', () => {
    const revisited = new Set(syllabus.days.flatMap((d) => d.revisits));
    expect(Object.keys(syllabus.concepts).filter((id) => !revisited.has(id))).toEqual([]);
  });
});

describe('checkSyllabus', () => {
  const broken = (change: (s: Syllabus) => void) => {
    const copy = structuredClone(syllabus);
    change(copy);
    return checkSyllabus(copy).map((p) => `${p.where}: ${p.message}`).join('\n');
  };
  const day = (s: Syllabus, n: number) => s.days[n - 1]!;

  it('notices a repeated word', () => {
    expect(broken((s) => { day(s, 50 + 1).words[0] = day(s, 1).words[0]!; }))
      .toBe('day 51: "hola" was already taught on day 1');
  });
  it('notices a missing word', () => {
    expect(broken((s) => { day(s, 12).words.pop(); })).toBe('day 12: has 11 words, expected 12');
  });
  it('notices a verb it cannot conjugate', () => {
    expect(broken((s) => { Object.assign(day(s, 16).words[0]!, { id: 'xar', es: 'xar' }); }))
      .toBe('day 16: the conjugator does not know "xar"');
  });
  it('notices revision of something not yet taught', () => {
    expect(broken((s) => { day(s, 4).revisits.push('imperfect'); }))
      .toBe('day 4: revisits "imperfect" before it is introduced');
  });
  it('notices a missing day', () => {
    expect(broken((s) => { s.days.splice(76, 1); })).toMatch(/has 119 days, expected 120/);
  });
});

/** Every curriculum topic in the brief, and where the course teaches it. */
const BRIEF: [phase: number, topic: string, found: string][] = [
  [1, 'Spanish alphabet', 'alphabet'],
  [1, 'Pronunciation', 'stress-accents'],
  [1, 'Vowels', 'vowels'],
  [1, 'Consonants', 'soft-consonants'],
  [1, 'Greetings', 'greetings'],
  [1, 'Introductions', 'naming'],
  [1, 'Numbers', 'numbers-20'],
  [1, 'Dates', 'dates'],
  [1, 'Time', 'telling-time'],
  [1, 'Gender', 'gender'],
  [1, 'Articles', 'articles'],
  [1, 'Adjectives', 'adjective-agreement'],
  [1, 'Present tense', 'present-ar'],
  [1, 'Basic questions', 'question-words'],
  [2, 'Regular verbs', 'present-all-persons'],
  [2, 'Irregular verbs', 'irregular-yo'],
  [2, 'Ser vs estar', 'ser-vs-estar'],
  [2, 'Tener', 'tener-expressions'],
  [2, 'Hacer and ir', 'irregular-yo'],
  [2, 'Querer', 'stem-ie'],
  [2, 'Sentence structures', 'word-order'],
  [2, 'Negation', 'negation'],
  [2, 'Question formation', 'question-formation'],
  [2, 'Possessive adjectives', 'possessives'],
  [2, 'Food and restaurants', 'topic:food'],
  [2, 'Family', 'topic:family'],
  [2, 'Daily routines', 'topic:routine'],
  [2, 'Shopping', 'topic:shopping'],
  [2, 'Directions', 'place-prepositions'],
  [3, 'Reflexive verbs', 'reflexives'],
  [3, 'Present progressive', 'present-progressive'],
  [3, 'Preterite', 'preterite-ar'],
  [3, 'Imperfect', 'imperfect'],
  [3, 'Future expressions', 'going-to'],
  [3, 'Travel, hotels and transport', 'topic:travel'],
  [3, 'Talking about experiences', 'experiences'],
  [3, 'Making plans', 'topic:plans'],
  [3, 'Expressing opinions', 'opinions'],
  [4, 'Complex past tense usage', 'past-narration'],
  [4, 'Present perfect', 'present-perfect'],
  [4, 'Future tense', 'future-simple'],
  [4, 'Conditional', 'conditional'],
  [4, 'Direct objects', 'direct-objects'],
  [4, 'Indirect objects', 'indirect-objects'],
  [4, 'Comparisons', 'comparatives'],
  [4, 'Connecting sentences', 'narrative-connectors'],
  [4, 'Expressing emotions', 'emotional-change'],
  [4, 'Giving explanations', 'explaining'],
  [4, 'Storytelling', 'topic:stories'],
  [5, 'Subjunctive introduction', 'subjunctive-forms'],
  [5, 'Complex sentences', 'subjunctive-time'],
  [5, 'Hypothetical situations', 'si-hypothetical'],
  [5, 'Expressing uncertainty', 'subjunctive-doubt'],
  [5, 'Advanced connectors', 'formal-connectors'],
  [5, 'Idiomatic expressions', 'idioms'],
  [5, 'Formal and informal Spanish', 'formal-register'],
  [5, 'Debates', 'debate-moves'],
  [5, 'Professional communication', 'topic:professional'],
  [5, 'Understanding natural speech', 'natural-speech'],
  [5, 'Regional vocabulary', 'voseo'],
  [6, 'Understanding longer audio', 'reported-speech'],
  [6, 'News and media', 'topic:media'],
  [6, 'Reading articles', 'text-structure'],
  [6, 'Writing paragraphs and essays', 'argument-essay'],
  [6, 'Presentations', 'signposting'],
  [6, 'Nuanced opinions', 'hedging'],
  [6, 'Handling disagreements', 'concession'],
  [6, 'Real-world simulations', 'topic:simulation'],
];

describe('the brief', () => {
  it.each(BRIEF)('phase %i covers %s', (phase, _topic, found) => {
    const days = syllabus.days.filter((d) =>
      found.startsWith('topic:') ? `topic:${d.topic}` === found : d.introduces.includes(found));
    expect(days.map((d) => d.phase)).toContain(phase);
  });
});
