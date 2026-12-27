/**
 * Checks the syllabus and every written lesson. Exits with an error if anything is wrong.
 *   --coverage   also shows how much of each text uses taught words
 *   --no-audio   skips the audio files, while lessons are still being written
 */
import { readdir } from 'node:fs/promises';
import { syllabus } from '../content/syllabus/index.ts';
import { checkLesson, checkSyllabus } from '../src/content/checks.ts';
import { clipsOf } from '../src/content/clips.ts';
import { coverage } from '../src/content/coverage.ts';
import { loadLessons } from '../src/content/load-lessons.ts';
import { countries, scenes, talks } from '../src/world/all.ts';
import { checkCountry, checkScene } from '../src/world/check-places.ts';
import { checkTalk } from '../src/world/check-talk.ts';
import { WORLD } from '../src/content/phases.ts';
import { worldClips } from '../src/world/clips.ts';

const show = (flag: string) => process.argv.includes(flag);
const lessons = await loadLessons();
const problems = checkSyllabus(syllabus);
const needed = new Map<number, Set<string>>();

for (const { file, lesson } of lessons) {
  if (lesson?.day !== Number(file.slice(4, 7))) {
    problems.push({ where: file, message: `contains day ${lesson?.day ?? 'nothing'}` });
  }
  const found = checkLesson(lesson, syllabus);
  problems.push(...found);
  if (found.length) continue;

  const phase = Math.ceil(lesson.day / 20);
  const clips = needed.get(phase) ?? new Set<string>();
  for (const c of clipsOf(lesson)) clips.add(c.id);
  needed.set(phase, clips);

  if (show('--coverage')) {
    const cast = Object.keys(lesson.listening.cast);
    const line = (name: string, text: string, glosses: Record<string, string> = {}) => {
      const taught = coverage(text, lesson.day, syllabus, cast);
      const helped = coverage(text, lesson.day, syllabus, [...cast, ...Object.keys(glosses)]);
      const rest = helped.unknown.length ? `, unexplained: ${helped.unknown.join(', ')}` : '';
      console.log(`day ${lesson.day} ${name}: ${Math.round(taught.known * 100)}% taught${rest}`);
    };
    line('listening', lesson.listening.lines.map((l) => l.es).join('\n'), lesson.listening.glosses);
    line('reading', lesson.reading.paragraphs.map((p) => p.es).join('\n'), lesson.reading.glosses);
    line('other', [
      ...lesson.vocabulary.items.map((i) => i.example.es), ...lesson.grammar.examples.map((e) => e.es),
      ...lesson.speaking.drills.map((d) => d.es), ...lesson.speaking.respond.map((r) => r.model.es),
      ...lesson.realLife.phrases.map((p) => p.es), lesson.writing.task.model.es,
    ].join('\n'), { ...lesson.listening.glosses, ...lesson.reading.glosses });
  }
}

const named = (where: string, found: string[]) => problems.push(...found.map((message) => ({ where, message })));
for (const t of talks) named(`conversation ${t.id}`, checkTalk(t, syllabus));
for (const c of countries) named(`country ${c.id}`, checkCountry(c));
for (const s of scenes) named(`place ${s.id}`, checkScene(s, new Set(talks.map((t) => t.id))));
needed.set(WORLD, new Set(worldClips().map((c) => c.id)));

let clipCount = 0;
if (!show('--no-audio')) {
  for (const [phase, ids] of needed) {
    clipCount += ids.size;
    const folder = new URL(`../public/audio/p${phase}/`, import.meta.url);
    const files = new Set((await readdir(folder).catch(() => [] as string[])).map((f) => f.replace(/\.m4a$/, '')));
    const missing = [...ids].filter((id) => !files.has(id));
    const unused = [...files].filter((id) => !ids.has(id));
    if (missing.length) problems.push({ where: `audio p${phase}`, message: `${missing.length} clips are missing` });
    if (unused.length) problems.push({ where: `audio p${phase}`, message: `${unused.length} clips are no longer used` });
  }
}

const words = syllabus.days.reduce((n, d) => n + d.words.length, 0);
console.log(
  `Syllabus: ${syllabus.days.length} days, ${words} words, ${Object.keys(syllabus.concepts).length} concepts. `
    + `Lessons written: ${lessons.length} of 120. World: ${talks.length} conversations, ${countries.length} countries, ${scenes.length} places.${clipCount ? ` Audio clips: ${clipCount}.` : ''}`,
);
if (problems.length) {
  for (const p of problems) console.error(`✗ ${p.where}: ${p.message}`);
  process.exit(1);
}
console.log('No problems found.');
