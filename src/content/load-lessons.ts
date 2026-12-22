import { readdir } from 'node:fs/promises';
import type { DayLesson } from './schema.ts';

const folder = new URL('../../content/days/', import.meta.url);

/** Loads every written lesson from disk. For scripts and tests; the app imports lessons on demand. */
export async function loadLessons(): Promise<{ file: string; lesson: DayLesson }[]> {
  const files = (await readdir(folder)).filter((name) => /^day-\d{3}\.ts$/.test(name)).sort();
  return Promise.all(
    files.map(async (file) => {
      const module = (await import(new URL(file, folder).href)) as { lesson: DayLesson };
      return { file, lesson: module.lesson };
    }),
  );
}
