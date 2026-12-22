import type { Teachable } from '../language/conjugate.ts';
import type {
  Bilingual, Cefr, Concept, DayKind, Skill, Syllabus, Topic,
} from './syllabus-types.ts';
import { parseWords } from './words.ts';

const AREAS = { G: 'grammar', P: 'pronunciation', C: 'communication' } as const;
const SKILL_CODES: Record<string, Skill> = {
  V: 'vocabulary', G: 'grammar', L: 'listening', S: 'speaking', R: 'reading', W: 'writing',
};

/** Extra detail for a concept: the words, verbs and tenses it unlocks. */
interface Unlocks {
  forms?: string;
  verbs?: string;
  tenses?: Teachable[];
}

/** One day as written by hand. Day numbers come from position, so they cannot be mistyped. */
export interface DaySource {
  /** "Spanish | English" */
  t: string;
  topic: Topic;
  /** "S: Introduce yourself", where the letter names the skill. */
  can: string[];
  /** New concepts: id → "G: Name", or with what it unlocks. */
  new?: Record<string, string | [string, Unlocks]>;
  /** Earlier concepts woven back in, separated by spaces. */
  again?: string;
  words?: string;
  sound: string;
  listen: string;
  speak: string;
  read: string;
  write: string;
  real: string;
}

export interface UnitSource {
  t: string;
  cefr: Cefr;
  days: [DaySource, DaySource, DaySource, DaySource, DaySource];
}

export type PhaseSource = [UnitSource, UnitSource, UnitSource, UnitSource];

const pair = (s: string): Bilingual => {
  const [es, en] = s.split('|').map((x) => x.trim());
  if (!es || !en) throw new Error(`Expected "Spanish | English", got "${s}"`);
  return { es, en };
};
const list = (s?: string) => s?.split(/\s+/).filter(Boolean) ?? [];

function kindOf(day: number): DayKind {
  if (day === 120) return 'final';
  if (day % 20 === 0) return 'phase-final';
  return day % 5 === 0 ? 'checkpoint' : 'lesson';
}

export function buildSyllabus(phases: PhaseSource[]): Syllabus {
  const syllabus: Syllabus = { units: [], days: [], concepts: {} };
  phases.forEach((units, p) => {
    units.forEach((source, u) => {
      const unit = p * 4 + u + 1;
      const phase = p + 1;
      syllabus.units.push({ unit, phase, title: pair(source.t) });
      source.days.forEach((d, i) => {
        const day = (unit - 1) * 5 + i + 1;
        for (const [id, value] of Object.entries(d.new ?? {})) {
          const [label, unlocks] = typeof value === 'string' ? [value, {} as Unlocks] : value;
          const [, code, name] = label.match(/^([A-Z]):\s*(.+)$/) ?? [];
          const area = AREAS[code as keyof typeof AREAS];
          if (!area || !name) throw new Error(`Day ${day}: cannot read concept "${label}"`);
          if (syllabus.concepts[id]) throw new Error(`Day ${day}: concept "${id}" already exists`);
          const concept: Concept = { id, name, area, cefr: source.cefr };
          if (unlocks.tenses) concept.tenses = unlocks.tenses;
          if (unlocks.forms) concept.forms = list(unlocks.forms);
          if (unlocks.verbs) concept.verbs = list(unlocks.verbs);
          syllabus.concepts[id] = concept;
        }
        syllabus.days.push({
          day, phase, unit, kind: kindOf(day), cefr: source.cefr, title: pair(d.t), topic: d.topic,
          objectives: d.can.map((line) => {
            const skill = SKILL_CODES[line[0]!];
            if (!skill || line[1] !== ':') throw new Error(`Day ${day}: cannot read "${line}"`);
            return { skill, text: line.slice(2).trim() };
          }),
          introduces: Object.keys(d.new ?? {}),
          revisits: list(d.again),
          words: parseWords(d.words ?? '', d.topic),
          sound: d.sound, listening: d.listen, speaking: d.speak,
          reading: d.read, writing: d.write, realLife: d.real,
        });
      });
    });
  });
  return syllabus;
}
