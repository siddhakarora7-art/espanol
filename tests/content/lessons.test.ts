import { describe, expect, it } from 'vitest';
import { syllabus } from '../../content/syllabus/index.ts';
import { checkLesson } from '../../src/content/checks.ts';
import { loadLessons } from '../../src/content/load-lessons.ts';
import { stressIndex, syllabify } from '../../src/language/syllables.ts';

const lessons = (await loadLessons()).map((l) => l.lesson);

/** "ah-peh-YEE-doh" → 4 beats, the third stressed. Null when it has no single stressed beat. */
function readGuide(guide: string) {
  const beats = guide.split('-');
  const loud = beats.flatMap((b, i) => (b.length > 1 && b === b.toUpperCase() ? [i] : []));
  return beats.length > 1 && loud.length === 1 ? { beats: beats.length, stress: loud[0]! } : null;
}

describe('written lessons', () => {
  it('run from Day 1 with no gaps', () => {
    expect(lessons.map((l) => l.day)).toEqual(lessons.map((_, i) => i + 1));
  });

  it.each(lessons)('Day $day passes every content check', (lesson) => {
    expect(checkLesson(lesson, syllabus)).toEqual([]);
  });

  it('give pronunciation guides that match the syllables and stress of the word', () => {
    const wrong: string[] = [];
    let checked = 0;
    for (const { day, vocabulary } of lessons) for (const { word, say } of vocabulary.items) {
      const forms = word.toLowerCase().split(', ').map((f) => f.replace(/^(el|la|los|las) /, ''));
      if (forms.some((f) => f.includes(' '))) continue; // a phrase is guided word by word
      for (const text of say.match(/[A-Za-z]+(?:-[A-Za-z]+)+/g) ?? []) {
        const guide = readGuide(text);
        if (!guide) continue;
        checked++;
        const fits = forms.some((f) => {
          const parts = syllabify(f);
          return parts.length === guide.beats && stressIndex(parts) === guide.stress;
        });
        if (!fits) wrong.push(`Day ${day} ${word}: ${text}`);
      }
    }
    expect(wrong).toEqual([]);
    expect(checked).toBeGreaterThan(100);
  });
});
