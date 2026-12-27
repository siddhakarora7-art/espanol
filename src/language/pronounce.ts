import { stressIndex, syllabify } from './syllables.ts';

export type Accent = 'latam' | 'spain';

export interface Pronunciation {
  /** Syllables of each word, as spelled. */
  syllables: string[][];
  /** Stressed syllables of each word, main stress first. Only -mente adverbs have two, and small words inside a phrase have none. */
  stress: number[][];
  /** Broad phonemic transcription, without slashes. */
  ipa: string;
  /** Approximate English respelling, with the stressed syllable in capitals. */
  respelling: string;
}

interface Sounds {
  onset: string[];
  glideIn: string;
  vowel: string;
  glideOut: string;
  coda: string[];
}

/** Words whose sound does not follow their spelling, respelled so that it does. */
const SOUNDS_LIKE: Record<string, string> = {
  méxico: 'méjico',
  mexicano: 'mejicano',
  mexicana: 'mejicana',
  mexicanos: 'mejicanos',
  mexicanas: 'mejicanas',
  oaxaca: 'oajaca',
  texas: 'tejas',
  xochimilco: 'sochimilco',
  wifi: 'güifi',
  web: 'güeb',
  whatsapp: 'guatsap',
  sándwich: 'sánguich',
  show: 'chou',
  jazz: 'yas',
  software: 'sófgüer',
  marketing: 'márquetin',
  podcast: 'pódcast',
};

const PLAIN: Record<string, string> = {
  á: 'a', é: 'e', í: 'i', ó: 'o', ú: 'u', ü: 'u',
};
const plain = (c: string) => PLAIN[c] ?? c;
const isVowel = (c: string | undefined) => c !== undefined && /[aeiouáéíóúü]/.test(c);
const isFront = (c: string | undefined) => c !== undefined && /[eiéí]/.test(c);

/** Picks the main vowel of a vowel group; its neighbours become glides. */
function mainVowel(group: string): number {
  const accented = group.search(/[áéíóú]/);
  if (accented >= 0) return accented;
  const strong = group.search(/[aeo]/);
  if (strong >= 0) return strong;
  // Two weak vowels: the second leads (cui-, ciu-), except in "-uy".
  return group.endsWith('y') ? Math.max(0, group.length - 2) : group.length - 1;
}

function soundsOf(syllables: string[], accent: Accent): Sounds[] {
  const soft = accent === 'spain' ? 'θ' : 's';
  const result: Sounds[] = [];

  syllables.forEach((raw, index) => {
    const s = raw.toLowerCase();
    const previous = syllables[index - 1]?.toLowerCase();
    const out: Sounds = { onset: [], glideIn: '', vowel: '', glideOut: '', coda: [] };
    let i = 0;

    if (index === 0 && s.startsWith('ps')) i = 1;
    if (/^hi[eé]/.test(s)) {
      out.onset.push('ʝ');
      i = 2;
    }

    const consonant = (target: string[]) => {
      const c = s[i]!;
      const pair = s.slice(i, i + 2);
      if (pair === 'ch') { target.push('t͡ʃ'); i += 2; return; }
      if (pair === 'll') { target.push('ʝ'); i += 2; return; }
      if (pair === 'rr') { target.push('r'); i += 2; return; }
      if (pair === 'qu') { target.push('k'); i += 2; return; }
      if (pair === 'gu' && isFront(s[i + 2])) { target.push('ɡ'); i += 2; return; }
      i += 1;
      switch (c) {
        case 'h': return;
        case 'c': target.push(isFront(s[i]) ? soft : 'k'); return;
        case 'z': target.push(soft); return;
        case 'g': target.push(isFront(s[i]) ? 'x' : 'ɡ'); return;
        case 'j': target.push('x'); return;
        case 'ñ': target.push('ɲ'); return;
        case 'v': target.push('b'); return;
        case 'y': target.push('ʝ'); return;
        case 'x': {
          if (target === out.coda) { target.push('k', 's'); return; }
          // Between vowels the k closes the previous syllable: tak.si.
          if (index > 0) result[index - 1]!.coda.push('k');
          target.push('s');
          return;
        }
        case 'r': {
          const strong =
            target === out.onset &&
            out.onset.length === 0 &&
            (index === 0 || /[nls]$/.test(previous ?? ''));
          target.push(strong ? 'r' : 'ɾ');
          return;
        }
        default: target.push(c);
      }
    };

    const vowelStarts = () => isVowel(s[i]) || (s[i] === 'y' && !isVowel(s[i + 1]));
    while (i < s.length && !vowelStarts()) consonant(out.onset);

    let group = '';
    while (i < s.length && (vowelStarts() || (s[i] === 'h' && isVowel(s[i + 1])))) {
      if (s[i] !== 'h') group += s[i];
      i += 1;
    }
    if (group) {
      const main = mainVowel(group);
      const glide = (c: string) => (/[iíy]/.test(c) ? 'j' : /[uúü]/.test(c) ? 'w' : plain(c));
      out.glideIn = [...group.slice(0, main)].map(glide).join('');
      out.vowel = group[main] === 'y' ? 'i' : plain(group[main]!);
      out.glideOut = [...group.slice(main + 1)].map(glide).join('');
    }
    while (i < s.length) consonant(out.coda);

    // A repeated s across syllables is a single sound: es-ce-na.
    const before = result[index - 1];
    if (before?.coda.at(-1) === 's' && out.onset[0] === 's') before.coda.pop();
    result.push(out);
  });
  return result;
}

const toIpa = (s: Sounds) =>
  s.onset.join('') + s.glideIn + s.vowel + s.glideOut + s.coda.join('');

const RESPELL_CONSONANT: Record<string, string> = {
  ɡ: 'g', θ: 'th', x: 'h', ʝ: 'y', ɲ: 'ny', ɾ: 'r', r: 'rr', 't͡ʃ': 'ch',
};
const RESPELL_VOWEL: Record<string, string> = {
  a: 'ah', e: 'eh', i: 'ee', o: 'oh', u: 'oo',
};
const RESPELL_DIPHTHONG: Record<string, string> = {
  ej: 'ay', oj: 'oy', aw: 'ow', ew: 'eh-oo', ow: 'oh-oo', uj: 'ooy',
};

function toRespelling(s: Sounds): string {
  const consonants = (list: string[]) => list.map((c) => RESPELL_CONSONANT[c] ?? c).join('');
  const onset = consonants(s.onset) + s.glideIn.replaceAll('j', 'y');
  let coda = consonants(s.coda);
  let nucleus = RESPELL_VOWEL[s.vowel] ?? '';
  if (s.glideOut) {
    const key = s.vowel + s.glideOut;
    if (key === 'aj') nucleus = onset ? 'y' : 'eye';
    else nucleus = RESPELL_DIPHTHONG[key] ?? nucleus + s.glideOut.replaceAll('j', 'y');
    // "SAYS" would be misread as the English word.
    if (key === 'ej' && coda === 's') coda = 'ss';
  }
  return onset + nucleus + coda;
}

/** Verb forms that only look like adverbs in -mente. */
const NOT_ADVERBS = new Set(['complemente', 'incremente', 'implemente', 'fundamente']);

/** Adverbs in -mente keep the stress of their adjective: ˌra.pi.daˈmen.te. */
function stresses(word: string, syllables: string[]): number[] {
  const lower = word.toLowerCase();
  const adjective = lower.slice(0, -5);
  if (lower.endsWith('mente') && adjective.length >= 4 && !NOT_ADVERBS.has(lower)) {
    return [syllables.length - 2, stressIndex(syllabify(adjective))];
  }
  return [stressIndex(syllables)];
}

/** Small words that lean on the word after them, so they carry no stress inside a phrase: la mesa is /la ˈme.sa/. */
const LEANING = new Set('el la los las lo le les me te se nos os mi mis tu tus su sus de del a al en con por para sin y e o u ni que si pero porque'.split(' '));

function pronounceWord(word: string, accent: Accent, leaning: boolean) {
  const syllables = syllabify(word);
  const spoken = syllabify(SOUNDS_LIKE[word.toLowerCase()] ?? word);
  const sounds = soundsOf(spoken, accent);
  const [main, second] = leaning ? [] : stresses(word, spoken);
  const ipa = sounds
    .map((s, i) => (i === main ? 'ˈ' : i === second ? 'ˌ' : i > 0 ? '.' : '') + toIpa(s))
    .join('');
  const respelling = sounds
    .map((s, i) => (i === main || i === second ? toRespelling(s).toUpperCase() : toRespelling(s)))
    .join('-');
  return { syllables, stress: leaning ? [] : stresses(word, syllables), ipa, respelling };
}

/** Pronunciation of a word or phrase, computed from its spelling. */
export function pronounce(text: string, accent: Accent = 'latam'): Pronunciation {
  const words = text.normalize('NFC').match(/\p{L}+/gu) ?? [];
  const parts = words.map((w, i) => pronounceWord(w, accent, i < words.length - 1 && LEANING.has(w.toLowerCase())));
  return {
    syllables: parts.map((p) => p.syllables),
    stress: parts.map((p) => p.stress),
    ipa: parts.map((p) => p.ipa).join(' '),
    respelling: parts.map((p) => p.respelling).join(' '),
  };
}
