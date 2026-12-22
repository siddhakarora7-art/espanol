import { describe, expect, it } from 'vitest';
import { pronounce } from '../../src/language/pronounce.ts';

describe('pronounce', () => {
  it.each([
    ['hola', 'ˈo.la'],
    ['queso', 'ˈke.so'],
    ['guitarra', 'ɡiˈta.ra'],
    ['pero', 'ˈpe.ɾo'],
    ['perro', 'ˈpe.ro'],
    ['rojo', 'ˈro.xo'],
    ['Enrique', 'enˈri.ke'],
    ['mañana', 'maˈɲa.na'],
    ['calle', 'ˈka.ʝe'],
    ['yo', 'ˈʝo'],
    ['noche', 'ˈno.t͡ʃe'],
    ['gente', 'ˈxen.te'],
    ['vaca', 'ˈba.ka'],
    ['bueno', 'ˈbwe.no'],
    ['ciudad', 'sjuˈdad'],
    ['pingüino', 'pinˈɡwi.no'],
    ['huevo', 'ˈwe.bo'],
    ['taxi', 'ˈtak.si'],
    ['muy', 'ˈmuj'],
    ['seis', 'ˈsejs'],
    ['autobús', 'aw.toˈbus'],
    ['México', 'ˈme.xi.ko'],
    ['podcast', 'ˈpod.kast'],
    ['increíble', 'in.kɾeˈi.ble'],
    ['vergüenza', 'beɾˈɡwen.sa'],
  ])('%s → /%s/', (word, ipa) => {
    expect(pronounce(word).ipa).toBe(ipa);
  });

  it('gives -mente adverbs two stresses', () => {
    expect(pronounce('rápidamente')).toMatchObject({
      ipa: 'ˌra.pi.daˈmen.te', respelling: 'RRAH-pee-dah-MEHN-teh', stress: [[3, 0]],
    });
    expect(pronounce('realmente').ipa).toBe('reˌalˈmen.te');
    expect(pronounce('aumente').stress).toEqual([[1]]);
  });

  it('separates Latin American and European c/z', () => {
    expect(pronounce('cerveza').ipa).toBe('seɾˈbe.sa');
    expect(pronounce('cerveza', 'spain').ipa).toBe('θeɾˈbe.θa');
  });

  it('covers every word of a phrase', () => {
    const result = pronounce('¡Buenos días!');
    expect(result.syllables).toEqual([['Bue', 'nos'], ['dí', 'as']]);
    expect(result.ipa).toBe('ˈbwe.nos ˈdi.as');
    expect(result.respelling).toBe('BWEH-nohs DEE-ahs');
  });

  it.each([
    ['hola', 'OH-lah'],
    ['gracias', 'GRAH-syahs'],
    ['jugo', 'HOO-goh'],
    ['señor', 'seh-NYOHR'],
    ['ley', 'LAY'],
    ['aire', 'EYE-reh'],
    ['que', 'KEH'],
    ['perro', 'PEH-rroh'],
  ])('respells %s as %s', (word, expected) => {
    expect(pronounce(word).respelling).toBe(expected);
  });

  it('treats decomposed accents like composed ones', () => {
    expect(pronounce('Perú'.normalize('NFD'))).toEqual(pronounce('Perú'));
  });
});
