import type { AlphabetModule, Glyph } from '../../core/alphabet';
import { LETTERS, MORSE_CODE, isLetter, normalizeText } from './code';
import { PHRASES, WORDS } from './phrases';
import { codeUnits } from './timing';
import { pathTo } from './tree';

export * from './code';
export * from './keyer';
export * from './timing';
export * from './tree';

/**
 * Letters introduced two at a time, from the shortest codes to the longest, so every
 * lesson builds on patterns already heard.
 */
export const MORSE_LESSONS: readonly (readonly string[])[] = [
  ['E', 'T'],
  ['I', 'A'],
  ['N', 'M'],
  ['S', 'U'],
  ['R', 'W'],
  ['D', 'K'],
  ['G', 'O'],
  ['H', 'V'],
  ['F', 'L'],
  ['P', 'J'],
  ['B', 'X'],
  ['C', 'Y'],
  ['Z', 'Q'],
];

const GLYPHS: readonly Glyph[] = LETTERS.map((letter) => ({
  id: letter,
  label: letter,
  code: MORSE_CODE[letter],
}));
const BY_ID = new Map(GLYPHS.map((g) => [g.id, g]));

export const morseAlphabet: AlphabetModule = {
  id: 'morse',
  name: 'Código Morse',
  glyphs: GLYPHS,
  lessons: MORSE_LESSONS,
  phrases: PHRASES.map(normalizeText),
  words: WORDS.map(normalizeText),
  glyph: (id) => BY_ID.get(id),
  normalize: normalizeText,
  matches: (id, input) => isLetter(id) && MORSE_CODE[id] === input,
  path: (id) => (isLetter(id) ? pathTo(id) : []),
  // Letter units plus the 3-unit gap that follows it.
  duration: (id) => (isLetter(id) ? codeUnits(MORSE_CODE[id]) + 3 : 0),
};
