import { describe, expect, it } from 'vitest';
import { MORSE_LESSONS, morseAlphabet } from '../src/alphabets/morse';

describe('morseAlphabet', () => {
  it('introduces every letter exactly once', () => {
    const order = MORSE_LESSONS.flat();
    expect(new Set(order).size).toBe(26);
    expect(order.slice(0, 6)).toEqual(['E', 'T', 'I', 'A', 'N', 'M']);
  });

  it('introduces letters from shortest to longest code', () => {
    const lengths = MORSE_LESSONS.flat().map((l) => morseAlphabet.glyph(l)!.code.length);
    expect([...lengths].sort((a, b) => a - b)).toEqual(lengths);
  });

  it('keeps phrases and words inside A–Z and spaces', () => {
    for (const text of [...morseAlphabet.phrases, ...morseAlphabet.words]) {
      expect(text).toMatch(/^[A-Z]+( [A-Z]+)*$/);
    }
  });

  it('matches input codes', () => {
    expect(morseAlphabet.matches('A', '.-')).toBe(true);
    expect(morseAlphabet.matches('A', '-.')).toBe(false);
    expect(morseAlphabet.matches('Ñ', '-.')).toBe(false);
  });

  it('measures letter durations in units', () => {
    expect(morseAlphabet.duration('E')).toBe(4);
    expect(morseAlphabet.duration('T')).toBe(6);
  });
});
