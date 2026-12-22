import { allForms, type Teachable } from '../language/conjugate.ts';
import { verbs } from '../../content/verbs.ts';
import type { Syllabus } from './syllabus-types.ts';
import { stripPronouns, tokenize, wordForms } from './words.ts';

/** First names used by the course's characters. They need no translation. */
const NAMES = new Set(
  ('Ana Andrés Beatriz Camila Carlos Carmen Carolina Clara Cristina Daniel Diana Diego Elena '
    + 'Emilia Emilio Fernanda Fernando Gabriela Hugo Inés Isabel Javier Jorge José Juan Julia '
    + 'Laura Lucas Lucía Luis Manuel Marcos María Mariana Mario Marta Martín Mateo Miguel Natalia '
    + 'Nicolás Nico Andrea Pablo Patricia Paula Pedro Rafael Ramón Raúl Ricardo Roberto Rosa Santiago Sara Sebastián '
    + 'Silvia Sofía Tomás Valentina Valeria Verónica Víctor Ximena').split(' '),
);

interface Known {
  forms: Set<string>;
  /** Infinitives, gerunds and commands: the forms that accept attached pronouns. */
  attachable: Set<string>;
}

const cache = new WeakMap<Syllabus, Map<number, Known>>();

export function tensesTaught(day: number, syllabus: Syllabus): Teachable[] {
  return syllabus.days
    .filter((d) => d.day <= day)
    .flatMap((d) => d.introduces)
    .flatMap((id) => syllabus.concepts[id]?.tenses ?? []);
}

function knownBy(day: number, syllabus: Syllabus): Known {
  const days = cache.get(syllabus) ?? new Map<number, Known>();
  cache.set(syllabus, days);
  const existing = days.get(day);
  if (existing) return existing;

  const tenses = tensesTaught(day, syllabus);
  const forms = new Set<string>();
  const attachable = new Set<string>();
  for (const d of syllabus.days) {
    if (d.day > day) continue;
    for (const id of d.introduces) {
      const concept = syllabus.concepts[id];
      for (const form of concept?.forms ?? []) forms.add(form);
      for (const inf of concept?.verbs ?? []) {
        for (const form of allForms(verbs[inf]!, tenses)) forms.add(form);
      }
    }
    for (const word of d.words) {
      for (const form of wordForms(word, tenses)) forms.add(form);
      for (const token of tokenize(word.es)) {
        const verb = verbs[token] ?? verbs[token.replace(/se$/, '')];
        if (!verb) continue;
        const commands = tenses.filter((t) => t === 'imperative' || t === 'gerund');
        for (const form of allForms(verb, commands)) attachable.add(form);
      }
    }
  }
  const known = { forms, attachable };
  days.set(day, known);
  return known;
}

/** How much of a text uses words and tenses taught by the given day. */
export function coverage(
  text: string,
  day: number,
  syllabus: Syllabus,
  extra: Iterable<string> = [],
): { known: number; unknown: string[] } {
  const { forms, attachable } = knownBy(day, syllabus);
  const allowed = new Set([...extra].flatMap((e) => tokenize(e.toLowerCase())));

  // A capital letter inside a sentence marks a name, wherever else it appears.
  const names = new Set(NAMES);
  for (const match of text.normalize('NFC').matchAll(/(?<=[\p{Ll},;:]\s+)\p{Lu}\p{L}*/gu)) {
    names.add(match[0]);
  }

  let total = 0;
  const unknown = new Map<string, number>();
  for (const token of tokenize(text)) {
    if (names.has(token)) continue;
    total += 1;
    const lower = token.toLowerCase();
    const known =
      forms.has(lower) ||
      allowed.has(lower) ||
      stripPronouns(lower).some((stem) => attachable.has(stem));
    if (!known) unknown.set(lower, (unknown.get(lower) ?? 0) + 1);
  }
  const missed = [...unknown.values()].reduce((a, b) => a + b, 0);
  return { known: total === 0 ? 1 : (total - missed) / total, unknown: [...unknown.keys()] };
}
