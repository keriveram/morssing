import type { KeyerTiming } from '../alphabets/morse/keyer';
import type { ToneSettings } from '../io/audio';

export interface Settings extends ToneSettings {
  vibration: boolean;
  /** Straight-key reading: dash threshold in units (adjusted by calibration). */
  dashThreshold: number;
  /** Straight-key reading: silence in units that closes a letter. */
  letterGap: number;
  /** A boss level every N levels (takes effect for levels not yet reached). */
  bossEvery: number;
}

export const DEFAULT_SETTINGS: Settings = {
  wpm: 12,
  toneHz: 650,
  volume: 0.7,
  vibration: true,
  dashThreshold: 2,
  letterGap: 3,
  bossEvery: 5,
};

export const LIMITS = {
  wpm: { min: 5, max: 30, step: 1 },
  toneHz: { min: 400, max: 1000, step: 10 },
  volume: { min: 0, max: 1, step: 0.05 },
  dashThreshold: { min: 1.2, max: 6, step: 0.1 },
  letterGap: { min: 2, max: 8, step: 0.5 },
  bossEvery: { min: 3, max: 10, step: 1 },
} as const;

export function keyerTiming(s: Settings): KeyerTiming {
  return { wpm: s.wpm, dashThreshold: s.dashThreshold, letterGap: s.letterGap };
}

/** Fills missing keys (older saves) and clamps out-of-range values. */
export function sanitizeSettings(raw: Partial<Settings> | null | undefined): Settings {
  const s = { ...DEFAULT_SETTINGS, ...(raw ?? {}) };
  for (const [key, { min, max }] of Object.entries(LIMITS)) {
    const k = key as keyof typeof LIMITS;
    const v = Number(s[k]);
    s[k] = Number.isFinite(v) ? Math.min(max, Math.max(min, v)) : DEFAULT_SETTINGS[k];
  }
  s.vibration = Boolean(s.vibration);
  return s;
}
