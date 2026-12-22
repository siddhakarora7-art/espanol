import { appendKeepingStress, unaccent } from './syllables.ts';

export const PERSONS = ['yo', 'tu', 'vos', 'el', 'nosotros', 'vosotros', 'ellos'] as const;
export type Person = (typeof PERSONS)[number];

export const PERSON_LABELS: Record<Person, string> = {
  yo: 'yo',
  tu: 'tú',
  vos: 'vos',
  el: 'él / ella / usted',
  nosotros: 'nosotros',
  vosotros: 'vosotros',
  ellos: 'ellos / ellas / ustedes',
};

export const SIMPLE_TENSES = [
  'present', 'preterite', 'imperfect', 'future', 'conditional',
  'subjPresent', 'subjImperfect', 'imperative', 'negativeImperative',
] as const;
export const COMPOUND_TENSES = [
  'presentPerfect', 'pluperfect', 'futurePerfect', 'conditionalPerfect',
  'subjPerfect', 'subjPluperfect',
] as const;
export const TENSES = [...SIMPLE_TENSES, ...COMPOUND_TENSES] as const;
export type SimpleTense = (typeof SIMPLE_TENSES)[number];
export type Tense = (typeof TENSES)[number];

export interface VerbSpec {
  inf: string;
  en: string;
  /** Vowel change in stressed stems: pensar → pienso, dormir → duermo, pedir → pido. */
  stem?: 'ie' | 'ue' | 'i';
  /** Stem vowel that takes a written accent when stressed: envío, continúo, reúno. */
  hiatus?: boolean;
  /** Irregular first person singular of the present. Also drives the subjunctive. */
  yo?: string;
  /** Strong preterite stem: tuv-, dij-, hic-. */
  pret?: string;
  /** Irregular future and conditional stem: tendr-. */
  fut?: string;
  /** Irregular present subjunctive stem: sep-, vay-, se-. */
  subj?: string;
  gerund?: string;
  participle?: string;
  /** Any form the rules above cannot produce. */
  forms?: Partial<Record<SimpleTense, Partial<Record<Person, string>>>>;
}

type Class = 'ar' | 'er' | 'ir';
type Endings = Record<Person, string>;

const endings = (list: string): Endings => {
  const [yo, tu, vos, el, nosotros, vosotros, ellos] = list.split(' ');
  return {
    yo: yo!, tu: tu!, vos: vos!, el: el!,
    nosotros: nosotros!, vosotros: vosotros!, ellos: ellos!,
  };
};

const PRESENT: Record<Class, Endings> = {
  ar: endings('o as ás a amos áis an'),
  er: endings('o es és e emos éis en'),
  ir: endings('o es ís e imos ís en'),
};
const PRETERITE: Record<Class, Endings> = {
  ar: endings('é aste aste ó amos asteis aron'),
  er: endings('í iste iste ió imos isteis ieron'),
  ir: endings('í iste iste ió imos isteis ieron'),
};
const STRONG_PRETERITE = endings('e iste iste o imos isteis ieron');
const IMPERFECT: Record<Class, Endings> = {
  ar: endings('aba abas abas aba ábamos abais aban'),
  er: endings('ía ías ías ía íamos íais ían'),
  ir: endings('ía ías ías ía íamos íais ían'),
};
const FUTURE = endings('é ás ás á emos éis án');
const CONDITIONAL = endings('ía ías ías ía íamos íais ían');
const SUBJUNCTIVE: Record<Class, Endings> = {
  ar: endings('e es es e emos éis en'),
  er: endings('a as as a amos áis an'),
  ir: endings('a as as a amos áis an'),
};
const SUBJ_IMPERFECT = endings('ra ras ras ra ramos rais ran');

const HABER: Record<(typeof COMPOUND_TENSES)[number], Endings> = {
  presentPerfect: endings('he has has ha hemos habéis han'),
  pluperfect: endings('había habías habías había habíamos habíais habían'),
  futurePerfect: endings('habré habrás habrás habrá habremos habréis habrán'),
  conditionalPerfect: endings('habría habrías habrías habría habríamos habríais habrían'),
  subjPerfect: endings('haya hayas hayas haya hayamos hayáis hayan'),
  subjPluperfect: endings('hubiera hubieras hubieras hubiera hubiéramos hubierais hubieran'),
};

const ACCENTS: Record<string, string> = { a: 'á', e: 'é', i: 'í', o: 'ó', u: 'ú' };

const stemOf = (v: VerbSpec) => v.inf.slice(0, -2);
const classOf = (v: VerbSpec) => unaccent(v.inf.slice(-2)) as Class;
/** leer, caer, oír, construir: i between vowels becomes y. */
const hasVowelStem = (v: VerbSpec) => /[aeou]$/.test(stemOf(v)) && !/[gq]u$/.test(stemOf(v));
const isUir = (v: VerbSpec) => /[^gq]uir$/.test(v.inf);

/** Keeps the consonant sound of the stem when the next vowel changes. */
function spell(stem: string, ending: string, cls: Class): string {
  const next = unaccent(ending[0] ?? '');
  if (cls === 'ar' && next === 'e') {
    if (stem.endsWith('gu')) return `${stem.slice(0, -1)}ü${ending}`;
    if (stem.endsWith('c')) return `${stem.slice(0, -1)}qu${ending}`;
    if (stem.endsWith('g')) return `${stem}u${ending}`;
    if (stem.endsWith('z')) return `${stem.slice(0, -1)}c${ending}`;
  }
  if (cls !== 'ar' && (next === 'a' || next === 'o')) {
    if (stem.endsWith('gu')) return stem.slice(0, -1) + ending;
    if (stem.endsWith('g')) return `${stem.slice(0, -1)}j${ending}`;
    if (/[aeiou]c$/.test(stem)) return `${stem.slice(0, -1)}zc${ending}`;
    if (stem.endsWith('c')) return `${stem.slice(0, -1)}z${ending}`;
  }
  return stem + ending;
}

function replaceLast(stem: string, pattern: RegExp, replacement: string): string {
  for (let i = stem.length - 1; i >= 0; i--) {
    // The u of a silent gu/qu is not a stem vowel.
    if (stem[i] === 'u' && /[gq]/.test(stem[i - 1] ?? '') && i === stem.length - 1) continue;
    if (pattern.test(stem[i]!)) return stem.slice(0, i) + replacement + stem.slice(i + 1);
  }
  return stem;
}

/** Stem used when the stem itself is stressed. */
function stressedStem(v: VerbSpec): string {
  const stem = stemOf(v);
  if (v.stem === 'ie') return replaceLast(stem, /e/, 'ie');
  if (v.stem === 'ue') return replaceLast(stem, /[ou]/, 'ue');
  if (v.stem === 'i') return replaceLast(stem, /e/, 'i');
  if (v.hiatus) {
    const vowel = [...stem].reverse().find((c) => c === 'i' || c === 'u')!;
    return replaceLast(stem, new RegExp(vowel), ACCENTS[vowel]!);
  }
  if (isUir(v)) return `${stem}y`;
  return stem;
}

/** Weakened stem of -ir verbs: durmió, pidiendo, sintamos. */
function weakStem(v: VerbSpec): string {
  const stem = stemOf(v);
  if (classOf(v) !== 'ir' || !v.stem) return stem;
  return v.stem === 'ue' ? replaceLast(stem, /o/, 'u') : replaceLast(stem, /e/, 'i');
}

const isStemStressed = (p: Person) => p === 'yo' || p === 'tu' || p === 'el' || p === 'ellos';

function present(v: VerbSpec, p: Person): string {
  const cls = classOf(v);
  if (p === 'yo' && v.yo) return v.yo;
  const ending = PRESENT[cls][p];
  if (isStemStressed(p)) return spell(stressedStem(v), ending, cls);
  const stem = stemOf(v);
  return hasVowelStem(v) && !isUir(v) && ending === 'imos' ? `${stem}ímos` : stem + ending;
}

function preterite(v: VerbSpec, p: Person): string {
  const cls = classOf(v);
  if (v.pret) {
    const ending = STRONG_PRETERITE[p];
    return v.pret + (v.pret.endsWith('j') && ending === 'ieron' ? 'eron' : ending);
  }
  const third = p === 'el' || p === 'ellos';
  const stem = third ? weakStem(v) : stemOf(v);
  const ending = PRETERITE[cls][p];
  if (cls !== 'ar' && hasVowelStem(v)) {
    if (third) return stem + ending.replace(/^i/, 'y');
    if (!isUir(v)) return stem + ending.replace(/^i/, 'í');
  }
  return p === 'yo' ? spell(stem, ending, cls) : stem + ending;
}

function subjunctive(v: VerbSpec, p: Person): string {
  const cls = classOf(v);
  const ending = SUBJUNCTIVE[cls][p];
  if (v.subj) return v.subj + ending;
  const plural = p === 'nosotros' || p === 'vosotros';
  if (v.yo?.endsWith('o') && !v.stem) return v.yo.slice(0, -1) + ending;
  if (v.yo?.endsWith('go')) return v.yo.slice(0, -1) + ending;
  if (isUir(v)) return `${stemOf(v)}y${ending}`;
  return spell(plural ? weakStem(v) : stressedStem(v), ending, cls);
}

function subjImperfect(v: VerbSpec, p: Person): string {
  const base = conjugate(v, 'preterite', 'ellos').slice(0, -3);
  const stem = p === 'nosotros' ? base.slice(0, -1) + ACCENTS[base.at(-1)!]! : base;
  return stem + SUBJ_IMPERFECT[p];
}

function imperative(v: VerbSpec, p: Person): string {
  if (p === 'tu') return conjugate(v, 'present', 'el');
  if (p === 'vos') {
    const cls = classOf(v);
    // One-syllable commands take no accent: ve, da.
    const single = !/[aeiouáéíóú]/.test(stemOf(v));
    return stemOf(v) + (single ? cls[0]! : ACCENTS[cls[0]!]!);
  }
  if (p === 'vosotros') return `${v.inf.slice(0, -1)}d`;
  return conjugate(v, 'subjPresent', p);
}

export function gerund(v: VerbSpec): string {
  if (v.gerund) return v.gerund;
  const cls = classOf(v);
  if (cls === 'ar') return `${stemOf(v)}ando`;
  return weakStem(v) + (hasVowelStem(v) ? 'yendo' : 'iendo');
}

export function participle(v: VerbSpec): string {
  if (v.participle) return v.participle;
  if (classOf(v) === 'ar') return `${stemOf(v)}ado`;
  return stemOf(v) + (hasVowelStem(v) && !isUir(v) ? 'ído' : 'ido');
}

export function conjugate(v: VerbSpec, tense: Tense, p: Person): string {
  if (tense in HABER) return `${HABER[tense as keyof typeof HABER][p]} ${participle(v)}`;
  const simple = tense as SimpleTense;
  const own = v.forms?.[simple];
  // Outside the present and commands, vos shares the tú form.
  const shares = p === 'vos' && simple !== 'present' && simple !== 'imperative';
  const given = own?.[p] ?? (shares ? own?.tu : undefined);
  if (given) return given;
  switch (simple) {
    case 'present': return present(v, p);
    case 'preterite': return preterite(v, p);
    case 'imperfect': {
      const stem = stemOf(v);
      return stem + IMPERFECT[classOf(v)][p];
    }
    case 'future': return (v.fut ?? unaccent(v.inf)) + FUTURE[p];
    case 'conditional': return (v.fut ?? unaccent(v.inf)) + CONDITIONAL[p];
    case 'subjPresent': return subjunctive(v, p);
    case 'subjImperfect': return subjImperfect(v, p);
    case 'imperative': return imperative(v, p);
    case 'negativeImperative': return `no ${conjugate(v, 'subjPresent', p)}`;
  }
}

/** Adds pronouns to the end of a form, writing an accent where the stress needs one. */
export function attachPronoun(form: string, ...pronouns: string[]): string {
  return appendKeepingStress(form, pronouns.join(''));
}

export const REFLEXIVE: Record<Person, string> = {
  yo: 'me', tu: 'te', vos: 'te', el: 'se', nosotros: 'nos', vosotros: 'os', ellos: 'se',
};

export function conjugateReflexive(v: VerbSpec, tense: Tense, p: Person): string {
  const pronoun = REFLEXIVE[p];
  const form = conjugate(v, tense, p);
  if (tense === 'negativeImperative') return form.replace(/^no /, `no ${pronoun} `);
  if (tense !== 'imperative') return `${pronoun} ${form}`;
  if (p === 'nosotros') return attachPronoun(form, 'nos').replace(/snos$/, 'nos');
  if (p === 'vosotros') return form === 'id' ? 'idos' : `${form.slice(0, -1)}os`;
  return attachPronoun(form, pronoun);
}

/** What a grammar topic can unlock: a tense, or one of the non-finite forms. */
export type Teachable = Tense | 'gerund' | 'participle';
export const TEACHABLE: readonly Teachable[] = [...TENSES, 'gerund', 'participle'];

/** Every form of a verb in the given tenses, plus its infinitive. */
export function allForms(v: VerbSpec, taught: readonly Teachable[] = TEACHABLE): Set<string> {
  const forms = new Set([v.inf]);
  for (const tense of taught) {
    if (tense === 'gerund' || tense === 'participle') {
      forms.add(tense === 'gerund' ? gerund(v) : participle(v));
      continue;
    }
    for (const person of PERSONS) {
      if (person === 'yo' && /mperative$/.test(tense)) continue;
      for (const word of conjugate(v, tense, person).split(' ')) forms.add(word);
    }
  }
  return forms;
}
