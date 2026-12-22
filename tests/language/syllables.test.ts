import { describe, expect, it } from 'vitest';
import { stressIndex, syllabify } from '../../src/language/syllables.ts';

const split = (word: string) => syllabify(word).join('-');

describe('syllabify', () => {
  it.each([
    ['hola', 'ho-la'],
    ['buenos', 'bue-nos'],
    ['perro', 'pe-rro'],
    ['calle', 'ca-lle'],
    ['noche', 'no-che'],
    ['agua', 'a-gua'],
    ['guitarra', 'gui-ta-rra'],
    ['pingüino', 'pin-güi-no'],
    ['queso', 'que-so'],
    ['día', 'dí-a'],
    ['país', 'pa-ís'],
    ['ciudad', 'ciu-dad'],
    ['instrucción', 'ins-truc-ción'],
    ['zanahoria', 'za-na-ho-ria'],
    ['estoy', 'es-toy'],
    ['muy', 'muy'],
    ['leer', 'le-er'],
    ['teatro', 'te-a-tro'],
    ['abril', 'a-bril'],
    ['hablar', 'ha-blar'],
    ['atlántico', 'a-tlán-ti-co'],
    ['transporte', 'trans-por-te'],
    ['construir', 'cons-truir'],
    ['búho', 'bú-ho'],
    ['ahora', 'a-ho-ra'],
    ['veintiún', 'vein-tiún'],
    ['uruguay', 'u-ru-guay'],
    ['ayer', 'a-yer'],
    ['desayuno', 'de-sa-yu-no'],
    ['oír', 'o-ír'],
    ['perspectiva', 'pers-pec-ti-va'],
    ['averigüe', 'a-ve-ri-güe'],
    ['izquierda', 'iz-quier-da'],
    ['actriz', 'ac-triz'],
  ])('%s → %s', (word, expected) => {
    expect(split(word)).toBe(expected);
  });

  it('keeps capitals', () => {
    expect(split('España')).toBe('Es-pa-ña');
  });

  it('treats decomposed accents like composed ones', () => {
    expect(split('día'.normalize('NFD'))).toBe('dí-a');
    expect(split('mañana'.normalize('NFD'))).toBe('ma-ña-na');
  });
});

describe('stressIndex', () => {
  it.each([
    ['ciudad', 1],
    ['lunes', 0],
    ['hablan', 0],
    ['estoy', 1],
    ['teléfono', 1],
    ['hablar', 1],
    ['mesa', 0],
    ['canción', 1],
    ['uruguay', 2],
    ['sol', 0],
  ])('%s is stressed on syllable %i', (word, index) => {
    expect(stressIndex(syllabify(word))).toBe(index);
  });
});
