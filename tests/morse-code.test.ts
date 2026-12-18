import { describe, expect, it } from 'vitest';
import {
  LETTERS,
  MORSE_CODE,
  decodeLetter,
  decodeText,
  encodeLetter,
  encodeText,
  normalizeText,
} from '../src/alphabets/morse/code';

describe('Morse table', () => {
  it('covers exactly A–Z with unique codes', () => {
    expect(LETTERS).toHaveLength(26);
    expect(LETTERS.join('')).toBe('ABCDEFGHIJKLMNOPQRSTUVWXYZ');
    const codes = new Set(Object.values(MORSE_CODE));
    expect(codes.size).toBe(26);
  });

  it('round-trips every letter', () => {
    for (const letter of LETTERS) {
      expect(decodeLetter(encodeLetter(letter)!)).toBe(letter);
    }
  });
});

describe('normalizeText', () => {
  it('uppercases and strips accents', () => {
    expect(normalizeText('Canción del árbol')).toBe('CANCION DEL ARBOL');
  });

  it('turns ñ into n', () => {
    expect(normalizeText('Año, niño, Ñandú')).toBe('ANO NINO NANDU');
  });

  it('drops digits and punctuation and collapses spaces', () => {
    expect(normalizeText('  ¡Hola,   mundo 42!  ')).toBe('HOLA MUNDO');
  });
});

describe('encode / decode', () => {
  it('encodes single letters case-insensitively', () => {
    expect(encodeLetter('s')).toBe('...');
    expect(encodeLetter('Ñ')).toBe('-.');
    expect(encodeLetter('7')).toBeUndefined();
  });

  it('decodes unknown codes as undefined', () => {
    expect(decodeLetter('......')).toBeUndefined();
  });

  it('encodes text with letter and word separators', () => {
    expect(encodeText('SOS')).toBe('... --- ...');
    expect(encodeText('hola mundo')).toBe('.... --- .-.. .- / -- ..- -. -.. ---');
  });

  it('decodes text with slash or wide gaps between words', () => {
    expect(decodeText('.... --- .-.. .- / -- ..- -. -.. ---')).toBe('HOLA MUNDO');
    expect(decodeText('... --- ...   ... --- ...')).toBe('SOS SOS');
    expect(decodeText('.- ...... -')).toBe('A?T');
  });

  it('round-trips normalized text', () => {
    const text = 'El pingüino baila en la montaña';
    expect(decodeText(encodeText(text))).toBe(normalizeText(text));
  });
});
