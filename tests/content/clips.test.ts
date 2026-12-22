import { describe, expect, it } from 'vitest';
import { choice, order } from '../../content/author.ts';
import { answerText, clipId, clipsOf, spoken } from '../../src/content/clips.ts';
import { validLesson } from './fixture.ts';

describe('clips', () => {
  it('gives the same words in the same voice the same id', () => {
    expect(clipId('mx-a', 'Buenos  días ')).toBe(clipId('mx-a', 'Buenos días'));
    expect(clipId('mx-a', 'Hola')).not.toBe(clipId('mx-b', 'Hola'));
    // Changing this would orphan every recorded clip.
    expect(clipId('mx-a', 'Hola')).toBe('2469gscqkvm');
  });

  it('gives single words a closing full stop and drops trailing dots', () => {
    expect(spoken('hola')).toBe('hola.');
    expect(spoken('¿Y tú?')).toBe('¿Y tú?');
    expect(spoken('¿me trae…?')).toBe('¿me trae,?');
    expect(spoken('Me llamo…')).toBe('Me llamo.');
  });

  it('reads email addresses, phone numbers and slashes the way a person would', () => {
    expect(spoken('Teléfono: 55 1234 5678.')).toBe('Teléfono: cinco, cinco, uno, dos, tres, cuatro, cinco, seis, siete, ocho.');
    expect(spoken('mateo@correo.mx')).toBe('mateo arroba correo punto eme equis.');
    expect(spoken('Es un… / Es una…')).toBe('Es un, Es una.');
    expect(spoken('el café: 1998')).toBe('el café: 1998.');
  });

  it('collects words, examples, dialogue, tables and answers', () => {
    const texts = clipsOf(validLesson()).map((c) => c.text);
    for (const text of ['la mesa', 'La mesa roja.', 'Compro una mesa.', 'yo compro', 'vos comprás', 'Yo compro un libro.', 'Leo un libro.']) {
      expect(texts).toContain(text);
    }
    expect(new Set(clipsOf(validLesson()).map((c) => c.id)).size).toBe(texts.length);
  });
});

describe('writing helpers', () => {
  it('keeps the right answer right after moving it', () => {
    const positions = new Set<number>();
    for (let i = 0; i < 40; i++) {
      const e = choice(`x${i}`, 'Pick', 'right', ['a', 'b', 'c'], 'why');
      if (e.type !== 'choice') throw new Error();
      expect(e.options[e.answer]).toBe('right');
      positions.add(e.answer);
    }
    expect(positions.size).toBe(4);
  });

  it('never shows word tiles already in order', () => {
    for (let i = 0; i < 40; i++) {
      const e = order(`x${i}`, 'I am Ana', 'Yo soy Ana.', 'why');
      if (e.type !== 'order') throw new Error();
      expect(e.words.join(' ')).not.toBe('yo soy Ana');
      expect([...e.words].sort()).toEqual(['Ana', 'soy', 'yo'].sort());
      expect(answerText(e)).toBe('Yo soy Ana.');
    }
  });
});
