import type { MorseSymbol } from './code';

/** Length of one Morse unit in milliseconds for a speed in words per minute (PARIS). */
export function unitMs(wpm: number): number {
  return 1200 / wpm;
}

/** Units a code occupies, counting intra-letter gaps but not the gap after it. */
export function codeUnits(code: string): number {
  let units = 0;
  for (const symbol of code) units += symbol === '-' ? 3 : 1;
  return units + Math.max(0, code.length - 1);
}

export interface ToneEvent {
  /** Offset from the start of the sequence, in ms. */
  start: number;
  /** Tone length, in ms. */
  duration: number;
  symbol: MorseSymbol;
}

/**
 * Converts Morse (letters separated by spaces, words by "/") into a schedule of tones.
 * Gaps follow the standard: 1 unit inside a letter, 3 between letters, 7 between words.
 */
export function toneSchedule(morse: string, wpm: number): { events: ToneEvent[]; total: number } {
  const unit = unitMs(wpm);
  const events: ToneEvent[] = [];
  let t = 0;
  const words = morse
    .trim()
    .split(/\s*\/\s*/)
    .filter(Boolean);
  words.forEach((word, wi) => {
    if (wi > 0) t += 6 * unit; // 1 already added after the last letter + 6 = 7
    const letters = word.split(/\s+/).filter(Boolean);
    letters.forEach((code, li) => {
      if (li > 0) t += 2 * unit; // 1 after the last symbol + 2 = 3
      [...code].forEach((symbol, si) => {
        if (si > 0) t += unit;
        const duration = (symbol === '-' ? 3 : 1) * unit;
        events.push({ start: t, duration, symbol: symbol as MorseSymbol });
        t += duration;
      });
      t += unit;
    });
  });
  return { events, total: Math.max(0, t - unit) };
}
