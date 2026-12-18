/**
 * International Morse code for the 26 Latin letters (ITU-R M.1677-1).
 * Codes use '.' for a dot (dit) and '-' for a dash (dah).
 */
export const MORSE_CODE = {
  A: '.-',
  B: '-...',
  C: '-.-.',
  D: '-..',
  E: '.',
  F: '..-.',
  G: '--.',
  H: '....',
  I: '..',
  J: '.---',
  K: '-.-',
  L: '.-..',
  M: '--',
  N: '-.',
  O: '---',
  P: '.--.',
  Q: '--.-',
  R: '.-.',
  S: '...',
  T: '-',
  U: '..-',
  V: '...-',
  W: '.--',
  X: '-..-',
  Y: '-.--',
  Z: '--..',
} as const satisfies Record<string, string>;

export type Letter = keyof typeof MORSE_CODE;
export type MorseSymbol = '.' | '-';

export const LETTERS = Object.keys(MORSE_CODE).sort() as Letter[];

const DECODE_TABLE: ReadonlyMap<string, Letter> = new Map(
  LETTERS.map((letter) => [MORSE_CODE[letter], letter]),
);

export function isLetter(value: string): value is Letter {
  return Object.prototype.hasOwnProperty.call(MORSE_CODE, value);
}

export function isValidCode(code: string): boolean {
  return /^[.-]+$/.test(code);
}

/**
 * Normalizes free text to the supported alphabet: uppercase A–Z and single spaces.
 * Accents are stripped (á → A, ü → U), ñ becomes N and any other character is dropped.
 */
export function normalizeText(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toUpperCase()
    .replace(/[^A-Z\s]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Morse code of one letter (case-insensitive, accents allowed). */
export function encodeLetter(char: string): string | undefined {
  const letter = normalizeText(char);
  return isLetter(letter) ? MORSE_CODE[letter] : undefined;
}

/** Letter for a Morse code, or undefined if the code is not a letter. */
export function decodeLetter(code: string): Letter | undefined {
  return DECODE_TABLE.get(code);
}

/**
 * Encodes text as Morse: letters separated by one space, words by " / ".
 * Unsupported characters are dropped after normalization.
 */
export function encodeText(text: string): string {
  return normalizeText(text)
    .split(' ')
    .filter(Boolean)
    .map((word) => [...word].map((c) => MORSE_CODE[c as Letter]).join(' '))
    .join(' / ');
}

/**
 * Decodes Morse written with spaces between letters and "/" (or 3+ spaces) between words.
 * Unknown codes become "?".
 */
export function decodeText(morse: string): string {
  return morse
    .trim()
    .split(/\s*\/\s*|\s{3,}/)
    .filter(Boolean)
    .map((word) =>
      word
        .split(/\s+/)
        .filter(Boolean)
        .map((code) => decodeLetter(code) ?? '?')
        .join(''),
    )
    .join(' ');
}
