/** Checks the syllabus and every written lesson. Exits with an error if anything is wrong. */
import { readdir } from 'node:fs/promises';
import { syllabus } from '../content/syllabus/index.ts';
import { checkLesson, checkSyllabus } from '../src/content/checks.ts';

const folder = new URL('../content/days/', import.meta.url);
const files = (await readdir(folder).catch(() => [] as string[]))
  .filter((name) => /^day-\d{3}\.ts$/.test(name))
  .sort();

const problems = checkSyllabus(syllabus);
for (const name of files) {
  const { lesson } = (await import(new URL(name, folder).href)) as { lesson?: { day?: number } };
  if (lesson?.day !== Number(name.slice(4, 7))) {
    problems.push({ where: name, message: `contains day ${lesson?.day ?? 'nothing'}` });
  }
  problems.push(...checkLesson(lesson, syllabus));
}

const words = syllabus.days.reduce((n, d) => n + d.words.length, 0);
console.log(
  `Syllabus: ${syllabus.days.length} days, ${words} words, `
    + `${Object.keys(syllabus.concepts).length} concepts. Lessons written: ${files.length} of 120.`,
);
if (problems.length) {
  for (const p of problems) console.error(`✗ ${p.where}: ${p.message}`);
  process.exit(1);
}
console.log('No problems found.');
