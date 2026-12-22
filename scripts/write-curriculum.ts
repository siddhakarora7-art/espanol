/** Writes docs/CURRICULUM.md from the syllabus, so the document cannot drift from the course. */
import { writeFile } from 'node:fs/promises';
import { syllabus } from '../content/syllabus/index.ts';

const PHASES = [
  'Foundations', 'Building sentences', 'Everyday communication',
  'Intermediate Spanish', 'Advanced communication', 'Real-world practice',
];
const KIND = {
  lesson: '', checkpoint: ' · checkpoint', 'phase-final': ' · phase final', final: ' · final assessment',
};
const { days, units, concepts } = syllabus;
const names = (ids: string[]) => ids.map((id) => concepts[id]!.name).join('; ');
const out = [
  '# The 120-day curriculum',
  '',
  '> Generated from `content/syllabus` by `npm run curriculum`. Edit the syllabus, not this file.',
  '',
  `${days.length} days · ${days.reduce((n, d) => n + d.words.length, 0)} words · `
    + `${Object.keys(concepts).length} grammar, pronunciation and communication topics`,
];

PHASES.forEach((phase, index) => {
  out.push('', `## Phase ${index + 1}: ${phase}`);
  for (const unit of units.filter((u) => u.phase === index + 1)) {
    const own = days.filter((d) => d.unit === unit.unit);
    out.push('', `### Unit ${unit.unit}: ${unit.title.es} (${unit.title.en}) · ${own[0]!.cefr}`);
    for (const d of own) {
      out.push('', `**Day ${d.day}: ${d.title.es}** (${d.title.en})${KIND[d.kind]}`, '');
      out.push(...d.objectives.map((o) => `- ${o.text} *(${o.skill})*`), '');
      if (d.introduces.length) out.push(`New: ${names(d.introduces)}  `);
      if (d.revisits.length) out.push(`Revisits: ${names(d.revisits)}  `);
      if (d.words.length) out.push(`Words: ${d.words.map((w) => `*${w.es}* ${w.en}`).join(' · ')}  `);
      out.push(
        `Sound: ${d.sound}  `, `Listening: ${d.listening}  `, `Speaking: ${d.speaking}  `,
        `Reading: ${d.reading}  `, `Writing: ${d.writing}  `, `Real life: ${d.realLife}`,
      );
    }
  }
});
await writeFile(new URL('../docs/CURRICULUM.md', import.meta.url), `${out.join('\n')}\n`);
console.log(`Wrote docs/CURRICULUM.md (${out.length} lines)`);
