import type { MorseSymbol } from './code';
import { decodeLetter, type Letter } from './code';
import { unitMs } from './timing';

/**
 * Settings for reading a straight key (one button: short press = dot, long press = dash).
 */
export interface KeyerTiming {
  /** Speed used to size one unit (PARIS). */
  wpm: number;
  /**
   * A press longer than `dashThreshold` units is a dash. The nominal split between a
   * 1-unit dot and a 3-unit dash is 2 units; tolerance/calibration moves it.
   */
  dashThreshold: number;
  /** Silence, in units, after which the current letter is closed. */
  letterGap: number;
}

export const DEFAULT_KEYER_TIMING: KeyerTiming = { wpm: 10, dashThreshold: 2, letterGap: 3 };

/** Classifies one press by its duration. */
export function classifyPress(durationMs: number, timing: KeyerTiming): MorseSymbol {
  return durationMs > timing.dashThreshold * unitMs(timing.wpm) ? '-' : '.';
}

/** Milliseconds of silence that close a letter. */
export function letterGapMs(timing: KeyerTiming): number {
  return timing.letterGap * unitMs(timing.wpm);
}

function median(values: readonly number[]): number {
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid]! : (sorted[mid - 1]! + sorted[mid]!) / 2;
}

/**
 * Finds the dash threshold (in units) that best separates the learner's own dots and
 * dashes: the geometric mean of the median dot and the median dash, which sits in the
 * middle on a ratio scale (dashes are ~3× dots). Clamped to a sensible range.
 * Returns undefined when the samples cannot be separated.
 */
export function calibrateDashThreshold(
  dotSamplesMs: readonly number[],
  dashSamplesMs: readonly number[],
  wpm: number,
): number | undefined {
  if (dotSamplesMs.length === 0 || dashSamplesMs.length === 0) return undefined;
  const dot = median(dotSamplesMs);
  const dash = median(dashSamplesMs);
  if (!(dash > dot) || dot <= 0) return undefined;
  const thresholdMs = Math.sqrt(dot * dash);
  const units = thresholdMs / unitMs(wpm);
  return Math.min(6, Math.max(1.2, Math.round(units * 100) / 100));
}

export type KeyerEvent =
  | { type: 'symbol'; symbol: MorseSymbol; code: string }
  | { type: 'letter'; code: string; letter: Letter | undefined };

/**
 * Turns key-down / key-up timestamps into symbols and letters.
 * Pure: the caller provides the clock (e.g. `performance.now()`) and calls `tick`
 * from a timer to close letters after the gap.
 */
export class Keyer {
  private downAt: number | null = null;
  private lastUpAt: number | null = null;
  private code = '';

  constructor(private timing: KeyerTiming = DEFAULT_KEYER_TIMING) {}

  setTiming(timing: KeyerTiming): void {
    this.timing = timing;
  }

  get pending(): string {
    return this.code;
  }

  get isDown(): boolean {
    return this.downAt !== null;
  }

  press(now: number): KeyerEvent[] {
    const events = this.tick(now);
    if (this.downAt === null) this.downAt = now;
    return events;
  }

  release(now: number): KeyerEvent[] {
    if (this.downAt === null) return [];
    const symbol = classifyPress(now - this.downAt, this.timing);
    this.downAt = null;
    this.lastUpAt = now;
    this.code += symbol;
    return [{ type: 'symbol', symbol, code: this.code }];
  }

  /** Closes the letter if the key has been up for at least the letter gap. */
  tick(now: number): KeyerEvent[] {
    if (this.downAt !== null || this.lastUpAt === null || this.code === '') return [];
    if (now - this.lastUpAt < letterGapMs(this.timing)) return [];
    return this.flush();
  }

  /** Closes the current letter immediately. */
  flush(): KeyerEvent[] {
    if (this.code === '') return [];
    const code = this.code;
    this.code = '';
    this.lastUpAt = null;
    return [{ type: 'letter', code, letter: decodeLetter(code) }];
  }

  reset(): void {
    this.downAt = null;
    this.lastUpAt = null;
    this.code = '';
  }
}
