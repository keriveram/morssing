import type { LevelDef } from './levels';
import { levelIntroducing } from './levels';
import { emptyStreak, type Streak } from './streak';

export interface LevelRecord {
  stars: number;
  bestMs: number;
  plays: number;
}

export interface GlyphStats {
  attempts: number;
  correct: number;
  /** Most recent results, oldest first (true = correct). */
  recent: boolean[];
}

export interface Progress {
  version: 1;
  levels: Record<number, LevelRecord>;
  glyphs: Record<string, GlyphStats>;
  streak: Streak;
  /** Earned badge ids with the date they were earned (YYYY-MM-DD). */
  badges: Record<string, string>;
}

export const RECENT_WINDOW = 8;
/** Correct answers within the recent window needed to master a glyph. */
export const MASTERY_CORRECT = 7;

export function emptyProgress(): Progress {
  return { version: 1, levels: {}, glyphs: {}, streak: emptyStreak(), badges: {} };
}

/** Level 1 is always open; any other level opens once the previous one has a star. */
export function isUnlocked(progress: Progress, levelNumber: number): boolean {
  if (levelNumber <= 1) return true;
  return (progress.levels[levelNumber - 1]?.stars ?? 0) > 0;
}

/** Highest unlocked level number. */
export function currentLevel(progress: Progress, levels: readonly LevelDef[]): number {
  let current = 1;
  for (const level of levels) if (isUnlocked(progress, level.number)) current = level.number;
  return current;
}

export function recordAttempt(progress: Progress, glyphId: string, correct: boolean): Progress {
  const prev = progress.glyphs[glyphId] ?? { attempts: 0, correct: 0, recent: [] };
  const next: GlyphStats = {
    attempts: prev.attempts + 1,
    correct: prev.correct + (correct ? 1 : 0),
    recent: [...prev.recent, correct].slice(-RECENT_WINDOW),
  };
  return { ...progress, glyphs: { ...progress.glyphs, [glyphId]: next } };
}

/** Saves a finished level, keeping the best stars and time. */
export function recordLevel(
  progress: Progress,
  levelNumber: number,
  stars: number,
  elapsedMs: number,
): Progress {
  const prev = progress.levels[levelNumber];
  const record: LevelRecord = {
    stars: Math.max(prev?.stars ?? 0, stars),
    bestMs: stars > 0 ? Math.min(prev?.bestMs ?? Infinity, elapsedMs) : (prev?.bestMs ?? Infinity),
    plays: (prev?.plays ?? 0) + 1,
  };
  return { ...progress, levels: { ...progress.levels, [levelNumber]: record } };
}

export type GlyphState = 'off' | 'learned' | 'mastered';

/**
 * A glyph is learned once the lesson that introduces it is passed, and mastered when
 * it is learned and almost every recent answer about it was right.
 */
export function glyphState(
  progress: Progress,
  levels: readonly LevelDef[],
  glyphId: string,
): GlyphState {
  const level = levelIntroducing(levels, glyphId);
  if (!level || (progress.levels[level.number]?.stars ?? 0) === 0) return 'off';
  const stats = progress.glyphs[glyphId];
  const recentCorrect = stats?.recent.filter(Boolean).length ?? 0;
  return stats && stats.recent.length >= RECENT_WINDOW && recentCorrect >= MASTERY_CORRECT
    ? 'mastered'
    : 'learned';
}

export function totalStars(progress: Progress): number {
  return Object.values(progress.levels).reduce((sum, l) => sum + l.stars, 0);
}
