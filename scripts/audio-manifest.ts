/** Writes the list of clips to record: node scripts/audio-manifest.ts OUT.json */
import { writeFile } from 'node:fs/promises';
import { clipsOf, spoken } from '../src/content/clips.ts';
import { loadLessons } from '../src/content/load-lessons.ts';

const out = process.argv[2];
if (!out) throw new Error('Usage: node scripts/audio-manifest.ts OUT.json');

const clips = new Map<string, { id: string; text: string; voice: string }>();
for (const { lesson } of await loadLessons()) {
  const phase = Math.ceil(lesson.day / 20);
  for (const c of clipsOf(lesson)) {
    const id = `p${phase}/${c.id}`;
    clips.set(id, { id, text: spoken(c.text), voice: c.voice });
  }
}
await writeFile(out, JSON.stringify([...clips.values()], null, 1));
console.log(`${clips.size} clips`);
