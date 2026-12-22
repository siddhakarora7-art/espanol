/**
 * Spanish syllable division and stress, following the standard spelling rules.
 * Consonant pairs such as "tl" stay together (a-tlán-ti-co), as in Latin America.
 */

const STRONG = new Set([...'aeoáéó']);
const WEAK = new Set([...'iuü']);
const WEAK_ACCENTED = new Set([...'íú']);
const FRONT = new Set([...'eiéí']);
const CLUSTERS = new Set([
  'pr', 'br', 'tr', 'dr', 'cr', 'gr', 'fr', 'pl', 'bl', 'cl', 'gl', 'fl', 'tl',
]);

interface Unit {
  text: string;
  vowel: boolean;
}

const isStrong = (c: string) => STRONG.has(c);
const isVowelLetter = (c: string | undefined) =>
  c !== undefined && (STRONG.has(c) || WEAK.has(c) || WEAK_ACCENTED.has(c));

/** Splits a word into letters, keeping ch, ll, rr, and silent-u pairs whole. */
function toUnits(word: string): Unit[] {
  const units: Unit[] = [];
  const lower = word.toLowerCase();
  let i = 0;
  while (i < word.length) {
    const pair = lower.slice(i, i + 2);
    const next = lower[i + 1];
    const afterPair = lower[i + 2];
    const silentU =
      (pair === 'qu' || pair === 'gu') && afterPair !== undefined && FRONT.has(afterPair);
    if (pair === 'ch' || pair === 'll' || pair === 'rr' || silentU) {
      units.push({ text: word.slice(i, i + 2), vowel: false });
      i += 2;
      continue;
    }
    const c = lower[i]!;
    // "y" is a vowel only when no vowel follows it: rey, muy, y.
    const vowel = c === 'y' ? !isVowelLetter(next) : isVowelLetter(c);
    units.push({ text: word[i]!, vowel });
    i += 1;
  }
  return units;
}

/** Whether vowel b continues the syllable of vowel a. */
function joins(a: string, b: string, afterB: string | undefined): boolean {
  if (a === b) return false;
  if (isStrong(a) && isStrong(b)) return false;
  if (isStrong(a) && WEAK_ACCENTED.has(b)) return false;
  if (WEAK_ACCENTED.has(a) && isStrong(b)) return false;
  // A weak vowel between two others belongs with the second: al-ca-hue-te.
  if (isStrong(a) && afterB !== undefined) return false;
  return true;
}

export function syllabify(input: string): string[] {
  const units = toUnits(input.normalize('NFC'));
  const lowerAt = (i: number) => units[i]?.text.toLowerCase();
  const vowelAt = (i: number) => (units[i]?.vowel ? lowerAt(i) : undefined);

  // Each nucleus is a run of units that form one vowel sound.
  const nuclei: { start: number; end: number }[] = [];
  for (let i = 0; i < units.length; i++) {
    const vowel = vowelAt(i);
    if (vowel === undefined) continue;
    const current = nuclei.at(-1);
    const previous = current && vowelAt(current.end);
    // A silent h between vowels does not separate them: prohi-bir.
    const adjacent =
      current && (current.end === i - 1 || (current.end === i - 2 && lowerAt(i - 1) === 'h'));
    if (current && previous && adjacent && joins(previous, vowel, vowelAt(i + 1))) {
      current.end = i;
    } else {
      nuclei.push({ start: i, end: i });
    }
  }
  if (nuclei.length === 0) return [units.map((u) => u.text).join('')];

  const starts = [0];
  for (let n = 1; n < nuclei.length; n++) {
    const from = nuclei[n - 1]!.end + 1;
    const to = nuclei[n]!.start;
    const count = to - from;
    let onset = Math.min(count, 1);
    if (count >= 2 && CLUSTERS.has(`${lowerAt(to - 2)}${lowerAt(to - 1)}`)) onset = 2;
    starts.push(to - onset);
  }
  return starts.map((start, n) =>
    units
      .slice(start, starts[n + 1] ?? units.length)
      .map((u) => u.text)
      .join(''),
  );
}

/** Index of the main stressed syllable, by the spelling rules. */
export function stressIndex(syllables: string[]): number {
  const marked = syllables.findIndex((s) => /[áéíóú]/i.test(s.normalize('NFC')));
  if (marked >= 0) return marked;
  const last = syllables.length - 1;
  const endsOpen = /[aeiouns]$/i.test(syllables[last] ?? '');
  return endsOpen ? Math.max(0, last - 1) : last;
}

const ADD_ACCENT: Record<string, string> = { a: 'á', e: 'é', i: 'í', o: 'ó', u: 'ú' };
const DROP_ACCENT: Record<string, string> = { á: 'a', é: 'e', í: 'i', ó: 'o', ú: 'u' };

export const unaccent = (s: string) => s.replace(/[áéíóú]/g, (c) => DROP_ACCENT[c]!);

/** Adds an ending without moving the stress, writing or dropping an accent as needed. */
export function appendKeepingStress(word: string, ending: string): string {
  const stressed = stressIndex(syllabify(word));
  const joined = word + ending;
  const next = syllabify(joined);
  const target = next[stressed]!;
  // An accent that separates two vowels stays: oírlo, países.
  const separates = /[íú]/.test(target) && syllabify(unaccent(joined)).length < next.length;
  if (separates) return joined;
  const bare = next.map((s, i) => (i === stressed ? unaccent(s) : s));
  if (stressIndex(bare) !== stressed) {
    const vowel = /[aeo]/.test(bare[stressed]!) ? /[aeo]/ : /[iu](?=[^iu]*$)/;
    bare[stressed] = bare[stressed]!.replace(vowel, (c) => ADD_ACCENT[c]!);
  }
  return bare.join('');
}
