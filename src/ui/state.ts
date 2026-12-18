import { computed, effect, signal } from '@preact/signals';
import { morseAlphabet, type Letter, LETTERS } from '../alphabets/morse';
import { buildLevels, type LevelDef } from '../core/levels';
import {
  emptyProgress,
  glyphState,
  recordLevel,
  type GlyphState,
  type Progress,
} from '../core/progress';
import { BADGES, awardBadges, newBadges } from '../core/badges';
import { computeStars, type Attempt } from '../core/scoring';
import { registerActivity } from '../core/streak';
import { audio } from '../io/audio';
import { cancelVibration, vibratePattern } from '../io/haptics';
import { load, save } from '../io/storage';
import { encodeText } from '../alphabets/morse/code';
import { DEFAULT_SETTINGS, sanitizeSettings, type Settings } from './settings';

export const alphabet = morseAlphabet;

export type Route =
  | { name: 'home' }
  | { name: 'lesson'; level: number }
  | { name: 'play'; level: number }
  | { name: 'boss'; level: number }
  | { name: 'results'; level: number; result: LevelResult }
  | { name: 'settings' }
  | { name: 'calibrate' }
  | { name: 'practice' }
  | { name: 'badges' };

export interface LevelResult {
  correct: number;
  total: number;
  elapsedMs: number;
  targetMs: number;
  stars: number;
  /** Letters that changed state (lit up) thanks to this level. */
  newlyLit: Letter[];
  /** Badges earned with this level. */
  newBadges: string[];
}

export const route = signal<Route>({ name: 'home' });
export const settings = signal<Settings>(DEFAULT_SETTINGS);
export const progress = signal<Progress>(emptyProgress());
export const ready = signal(false);
export const toast = signal<string | null>(null);

export const levels = computed<LevelDef[]>(() =>
  buildLevels(alphabet, { bossEvery: settings.value.bossEvery }),
);

export const boardStates = computed(() => {
  const states: Partial<Record<Letter, GlyphState>> = {};
  for (const l of LETTERS) states[l] = glyphState(progress.value, levels.value, l);
  return states;
});

export function navigate(next: Route): void {
  audio.stop();
  cancelVibration();
  route.value = next;
  if (typeof window !== 'undefined') window.scrollTo({ top: 0 });
}

let toastTimer: ReturnType<typeof setTimeout> | undefined;
export function showToast(message: string): void {
  toast.value = message;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (toast.value = null), 2600);
}

/** Plays Morse text with sound and, if enabled, vibration in sync. */
export function playMorse(morse: string) {
  const s = settings.value;
  const playback = audio.play(morse, s);
  if (s.vibration) vibratePattern(playback.events, playback.startsAt);
  return playback;
}

export function playLetter(letter: string) {
  return playMorse(encodeText(letter));
}

export async function initState(): Promise<void> {
  const [savedSettings, savedProgress] = await Promise.all([
    load<Partial<Settings> | null>('settings', null),
    load<Progress | null>('progress', null),
  ]);
  settings.value = sanitizeSettings(savedSettings);
  if (savedProgress && savedProgress.version === 1) {
    progress.value = { ...emptyProgress(), ...savedProgress };
  }
  ready.value = true;
  effect(() => void save('settings', settings.value));
  effect(() => void save('progress', progress.value));
}

export function resetProgress(): void {
  progress.value = emptyProgress();
}

/**
 * Saves a finished level (stars, streak, badges) and opens the results screen.
 * `before` is the board state captured when the level started, to show what lit up.
 */
export function completeLevel(
  levelNumber: number,
  attempt: Attempt,
  before: Partial<Record<Letter, GlyphState>>,
  { failed = false }: { failed?: boolean } = {},
): void {
  const stars = failed ? 0 : computeStars(attempt);
  const now = new Date();
  let p = recordLevel(progress.value, levelNumber, stars, attempt.elapsedMs);
  if (stars > 0) p = { ...p, streak: registerActivity(p.streak, now) };
  const earned = newBadges({ progress: p, levels: levels.value, glyphIds: LETTERS });
  p = awardBadges(p, earned, now);
  progress.value = p;
  const after = boardStates.value;
  const newlyLit = LETTERS.filter((l) => after[l] !== before[l]);
  navigate({
    name: 'results',
    level: levelNumber,
    result: {
      ...attempt,
      stars,
      newlyLit,
      newBadges: earned.map((id) => BADGES.find((b) => b.id === id)!.name),
    },
  });
}
