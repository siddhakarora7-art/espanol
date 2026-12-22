import { conjugate, conjugateReflexive, type Person, type Tense } from '../language/conjugate.ts';
import { verbs } from '../../content/verbs.ts';
import { coverage, tensesTaught } from './coverage.ts';
import { DayLessonSchema, type DayLesson, type Exercise } from './schema.ts';
import type { DayKind, Skill, Syllabus } from './syllabus-types.ts';
import { tokenize, usesWord } from './words.ts';

export interface Problem {
  where: string;
  message: string;
}

/** Share of a reading or dialogue that may be neither taught nor explained. */
const MAX_UNEXPLAINED = 0.05;
export const WORDS_PER_LESSON = 12;
/** Questions an assessment needs before its result means anything. */
const MIN_QUIZ: Record<DayKind, number> = { lesson: 6, checkpoint: 20, 'phase-final': 32, final: 60 };
const ASSESSED: Skill[] = ['vocabulary', 'grammar', 'listening', 'reading', 'writing'];
const MIN_PER_SKILL = 3;

const normal = (s: string) =>
  s.normalize('NFC').toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, '').replace(/\s+/g, ' ').trim();
const sameWords = (a: string, b: string) =>
  normal(a).split(' ').sort().join(' ') === normal(b).split(' ').sort().join(' ');
const repeated = (list: string[]) => list.filter((x, i) => list.indexOf(x) !== i);

/** el and un, or la and una, in one matching exercise: either would fit the same nouns. */
const sharedArticle = (pairs: [string, string][]) => {
  const left = new Set(pairs.map(([a]) => normal(a)));
  return [['el', 'un'], ['la', 'una'], ['los', 'unos'], ['las', 'unas']]
    .some(([a, b]) => left.has(a!) && left.has(b!));
};

function checkVerb(
  verb: { inf: string; tense: Tense; person: Person; reflexive?: boolean | undefined },
  day: number,
  syllabus: Syllabus,
): { problem: string } | { form: string } {
  const spec = verbs[verb.inf];
  if (!spec) return { problem: `the conjugator does not know "${verb.inf}"` };
  // Ser and tener are taught as whole verbs before the present tense is.
  const taughtWhole = verb.tense === 'present' && syllabus.days.some((d) =>
    d.day <= day && d.introduces.some((id) => syllabus.concepts[id]?.verbs?.includes(verb.inf)));
  if (!taughtWhole && !tensesTaught(day, syllabus).includes(verb.tense)) {
    return { problem: `${verb.tense} has not been taught by day ${day}` };
  }
  const make = verb.reflexive ? conjugateReflexive : conjugate;
  return { form: make(spec, verb.tense, verb.person) };
}

function checkExercise(e: Exercise, day: number, syllabus: Syllabus, extra: string[]): string[] {
  const found: string[] = [];
  const mustBeTaught = (es: string) => {
    const { unknown } = coverage(es, day, syllabus, extra);
    if (unknown.length) found.push(`needs words that have not been taught: ${unknown.join(', ')}`);
  };
  for (const id of e.concepts ?? []) {
    if (!syllabus.concepts[id]) found.push(`unknown concept "${id}"`);
  }

  if ('audio' in e && e.audio) mustBeTaught(e.audio);
  if ('passage' in e && e.passage) mustBeTaught(e.passage);

  switch (e.type) {
    case 'choice': {
      if (e.answer >= e.options.length) {
        found.push(`answer ${e.answer} is not one of the ${e.options.length} options`);
      }
      // Punctuation and accents can be the point of a question, so only spacing and case fold.
      const options = e.options.map((o) => o.trim().toLowerCase());
      if (repeated(options).length) found.push(`same option twice: "${repeated(options)[0]}"`);
      for (const key of Object.keys(e.whyWrong ?? {})) {
        if (!e.options.includes(key)) found.push(`feedback for "${key}", which is not an option`);
        else if (e.options[e.answer] === key) found.push(`"${key}" is correct but has "wrong" feedback`);
      }
      break;
    }
    case 'gap': {
      if (e.sentence.split('___').length !== 2) found.push('needs exactly one blank, written ___');
      else mustBeTaught(e.sentence.replace('___', e.accepted[0]!));
      if (e.verb) {
        const result = checkVerb(e.verb, day, syllabus);
        if ('problem' in result) found.push(result.problem);
        else if (normal(e.accepted[0]!) !== normal(result.form)) {
          found.push(`answer "${e.accepted[0]}" should be "${result.form}"`);
        }
      }
      break;
    }
    case 'order':
      for (const answer of e.accepted) {
        if (!sameWords(answer, e.words.join(' '))) {
          found.push(`answer "${answer}" does not use the given words`);
        }
      }
      mustBeTaught(e.accepted[0]!);
      break;
    case 'translate':
      if (e.to === 'es') mustBeTaught(e.accepted[0]!);
      break;
    case 'correct':
      if (e.accepted.some((a) => normal(a) === normal(e.given))) {
        found.push(`"${e.given}" is already correct`);
      }
      mustBeTaught(e.accepted[0]!);
      break;
    case 'match':
      for (const side of [0, 1] as const) {
        const twice = repeated(e.pairs.map((p) => normal(p[side])));
        if (twice.length) found.push(`"${twice[0]}" has more than one match`);
      }
      if (sharedArticle(e.pairs)) found.push('two articles fit the same noun, so more than one match is right');
      break;
    case 'dictation':
      mustBeTaught(e.es);
      break;
    case 'conjugate': {
      const result = checkVerb(e, day, syllabus);
      if ('problem' in result) found.push(result.problem);
      break;
    }
    case 'truefalse':
      break;
  }
  return found;
}

export function exercisesOf(lesson: DayLesson): { block: string; exercise: Exercise }[] {
  const blocks = {
    vocabulary: lesson.vocabulary.practice,
    grammar: lesson.grammar.practice,
    listening: lesson.listening.questions,
    reading: lesson.reading.questions,
    writing: lesson.writing.practice,
    quiz: lesson.quiz,
  };
  return Object.entries(blocks).flatMap(([block, list]) =>
    list.map((exercise) => ({ block, exercise })));
}

export function checkLesson(input: unknown, syllabus: Syllabus): Problem[] {
  const parsed = DayLessonSchema.safeParse(input);
  if (!parsed.success) {
    const day = (input as { day?: number } | null)?.day;
    return parsed.error.issues.map((issue) => ({
      where: `day ${day ?? '?'} ${issue.path.join('.')}`,
      message: issue.message,
    }));
  }
  const lesson = parsed.data;
  const { day } = lesson;
  const problems: Problem[] = [];
  const report = (where: string, message: string) =>
    problems.push({ where: `day ${day} ${where}`, message });

  const plan = syllabus.days.find((d) => d.day === day);
  if (!plan) {
    report('', 'is not in the syllabus');
    return problems;
  }

  const planned = new Map(plan.words.map((w) => [w.es, w]));
  const written = lesson.vocabulary.items.map((i) => i.word);
  for (const twice of repeated(written)) report('vocabulary', `"${twice}" appears twice`);
  for (const es of planned.keys()) {
    if (!written.includes(es)) report('vocabulary', `"${es}" is missing`);
  }
  for (const item of lesson.vocabulary.items) {
    const word = planned.get(item.word);
    if (!word) report('vocabulary', `"${item.word}" is not in the syllabus for this day`);
    else if (!usesWord(item.example.es, word)) {
      report('vocabulary', `example "${item.example.es}" does not contain "${item.word}"`);
    }
  }

  const glosses = {
    ...lesson.listening.glosses,
    ...lesson.reading.glosses,
  };
  const all = exercisesOf(lesson);
  for (const twice of repeated(all.map((x) => x.exercise.id))) report(twice, 'id is used twice');
  for (const { block, exercise } of all) {
    for (const message of checkExercise(exercise, day, syllabus, Object.keys(glosses))) {
      report(`${block} ${exercise.id}`, message);
    }
  }

  if (lesson.quiz.length < MIN_QUIZ[plan.kind]) {
    report('quiz', `has ${lesson.quiz.length} questions, expected at least ${MIN_QUIZ[plan.kind]}`);
  }
  const practised = new Set(all.flatMap((x) => x.exercise.concepts ?? []));
  if (plan.kind === 'lesson' && plan.revisits.length && !plan.revisits.some((id) => practised.has(id))) {
    report('', `practises nothing from earlier days (${plan.revisits.join(', ')})`);
  }
  if (plan.kind !== 'lesson') {
    for (const skill of ASSESSED) {
      const count = lesson.quiz.filter((e) => e.skill === skill).length;
      if (count < MIN_PER_SKILL) report('quiz', `has only ${count} ${skill} questions`);
    }
    for (const id of plan.revisits) {
      if (syllabus.concepts[id]?.area === 'grammar' && !practised.has(id)) {
        report('quiz', `never tests "${id}"`);
      }
    }
  }

  for (const table of lesson.grammar.tables) {
    if ('conjugation' in table) {
      for (const inf of table.conjugation.verbs) {
        const result = checkVerb(
          { inf, tense: table.conjugation.tense, person: 'tu' }, day, syllabus);
        if ('problem' in result) report('grammar table', result.problem);
      }
    } else if (table.rows.some((row) => row.length !== table.head.length)) {
      report('grammar table', `"${table.caption}" has a row of the wrong length`);
    }
  }

  for (const who of new Set(lesson.listening.lines.map((l) => l.who))) {
    if (!lesson.listening.cast[who]) report('listening', `${who} has no voice`);
  }

  const texts = {
    listening: [lesson.listening.lines.map((l) => l.es), lesson.listening.glosses] as const,
    reading: [lesson.reading.paragraphs.map((p) => p.es), lesson.reading.glosses] as const,
  };
  for (const [block, [parts, own]] of Object.entries(texts)) {
    const extra = [...Object.keys(own ?? {}), ...Object.keys(lesson.listening.cast)];
    const { known, unknown } = coverage(parts.join('\n'), day, syllabus, extra);
    if (1 - known > MAX_UNEXPLAINED) {
      report(block, `explain these words or replace them: ${unknown.join(', ')}`);
    }
  }

  const { model, minWords } = lesson.writing.task;
  if (plan.kind === 'lesson' && tokenize(model.es).length < minWords && minWords > 10) {
    report('writing', `the model answer is shorter than the ${minWords} words asked for`);
  }
  return problems;
}

export function checkSyllabus(syllabus: Syllabus): Problem[] {
  const problems: Problem[] = [];
  const report = (where: string, message: string) => problems.push({ where, message });
  const introducedOn = new Map<string, number>();
  const wordDay = new Map<string, number>();

  syllabus.days.forEach((d, index) => {
    const at = `day ${d.day}`;
    if (d.day !== index + 1) report(at, `expected day ${index + 1} here`);
    if (d.phase !== Math.ceil(d.day / 20)) report(at, `is in phase ${d.phase}`);
    if (d.unit !== Math.ceil(d.day / 5)) report(at, `is in unit ${d.unit}`);
    const kind =
      d.day === 120 ? 'final' : d.day % 20 === 0 ? 'phase-final' : d.day % 5 === 0 ? 'checkpoint' : 'lesson';
    if (d.kind !== kind) report(at, `should be a ${kind}, not a ${d.kind}`);

    const wanted = kind === 'lesson' ? WORDS_PER_LESSON : 0;
    if (d.words.length !== wanted) report(at, `has ${d.words.length} words, expected ${wanted}`);
    for (const word of d.words) {
      const earlier = wordDay.get(word.id);
      if (earlier) report(at, `"${word.es}" was already taught on day ${earlier}`);
      else wordDay.set(word.id, d.day);
      if (word.pos === 'verb' && !verbs[word.es] && !verbs[word.es.replace(/se$/, '')]) {
        report(at, `the conjugator does not know "${word.es}"`);
      }
    }

    if (d.objectives.length < 3) report(at, 'needs at least three objectives');
    if (new Set(d.objectives.map((o) => o.skill)).size < 3) report(at, 'objectives cover too few skills');
    if (kind === 'lesson' && d.introduces.length === 0) report(at, 'introduces nothing');
    if (kind !== 'lesson' && d.introduces.length > 0) report(at, 'an assessment day should not introduce concepts');
    if (d.day > 2 && d.revisits.length === 0) report(at, 'revisits nothing');
    for (const id of d.revisits) {
      if (!introducedOn.has(id)) report(at, `revisits "${id}" before it is introduced`);
    }
    for (const id of d.introduces) {
      const concept = syllabus.concepts[id];
      if (!concept) report(at, `unknown concept "${id}"`);
      for (const inf of concept?.verbs ?? []) {
        if (!verbs[inf]) report(at, `the conjugator does not know "${inf}"`);
      }
      if (introducedOn.has(id)) report(at, `"${id}" was already introduced on day ${introducedOn.get(id)}`);
      else introducedOn.set(id, d.day);
    }
  });

  if (syllabus.days.length !== 120) report('syllabus', `has ${syllabus.days.length} days, expected 120`);
  for (const id of Object.keys(syllabus.concepts)) {
    if (!introducedOn.has(id)) report('syllabus', `concept "${id}" is never introduced`);
  }
  return problems;
}
