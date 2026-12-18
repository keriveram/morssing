import { describe, expect, it } from 'vitest';
import { morseAlphabet } from '../src/alphabets/morse';
import { buildLevels, levelIntroducing } from '../src/core/levels';
import { buildExercises } from '../src/core/exercises';
import { createRng } from '../src/core/random';
import { computeStars } from '../src/core/scoring';
import {
  currentLevel,
  emptyProgress,
  glyphState,
  isUnlocked,
  recordAttempt,
  recordLevel,
} from '../src/core/progress';

const levels = buildLevels(morseAlphabet);

describe('buildLevels', () => {
  it('puts a boss on every fifth level and ends with a boss', () => {
    const bosses = levels.filter((l) => l.kind === 'boss').map((l) => l.number);
    expect(bosses.slice(0, 3)).toEqual([5, 10, 15]);
    expect(levels[levels.length - 1]!.kind).toBe('boss');
  });

  it('introduces all 26 letters in lesson levels', () => {
    const introduced = levels.flatMap((l) => l.newGlyphs);
    expect(new Set(introduced).size).toBe(26);
    expect(levels[0]!.newGlyphs).toEqual(['E', 'T']);
  });

  it('accumulates known letters', () => {
    expect(levels[1]!.known).toEqual(['E', 'T', 'I', 'A']);
    expect(levels[4]!.known).toEqual(levels[3]!.known);
  });

  it('honours a custom boss interval', () => {
    const custom = buildLevels(morseAlphabet, { bossEvery: 3 });
    expect(
      custom
        .filter((l) => l.kind === 'boss')
        .map((l) => l.number)
        .slice(0, 2),
    ).toEqual([3, 6]);
  });
});

describe('buildExercises', () => {
  it('drills new letters and reviews older ones', () => {
    const level = levelIntroducing(levels, 'N')!;
    const exercises = buildExercises(level, createRng(1));
    expect(exercises).toHaveLength(8);
    const fresh = exercises.filter((e) => level.newGlyphs.includes(e.glyphId));
    expect(fresh.length).toBeGreaterThanOrEqual(4);
    expect(exercises.some((e) => !level.newGlyphs.includes(e.glyphId))).toBe(true);
    for (const g of level.newGlyphs) {
      expect(exercises.filter((e) => e.glyphId === g).length).toBeGreaterThanOrEqual(2);
    }
  });

  it('offers the right answer among known letters only', () => {
    const level = levels[0]!;
    for (const e of buildExercises(level, createRng(7))) {
      expect(e.options).toContain(e.glyphId);
      expect(e.options!.every((o) => level.known.includes(o))).toBe(true);
    }
  });

  it('is reproducible with the same seed', () => {
    const a = buildExercises(levels[2]!, createRng(42));
    const b = buildExercises(levels[2]!, createRng(42));
    expect(a).toEqual(b);
  });

  it('rotates through every enabled kind', () => {
    const kinds = buildExercises(levels[3]!, createRng(3), {
      kinds: ['recognize', 'transmit', 'path'],
    }).map((e) => e.kind);
    expect(new Set(kinds)).toEqual(new Set(['recognize', 'transmit', 'path']));
  });
});

describe('computeStars', () => {
  const base = { total: 10, targetMs: 30000 };
  it('fails below 60 %', () => {
    expect(computeStars({ ...base, correct: 5, elapsedMs: 1000 })).toBe(0);
  });
  it('gives one star for a pass', () => {
    expect(computeStars({ ...base, correct: 6, elapsedMs: 1000 })).toBe(1);
  });
  it('gives two stars for 80 % or more', () => {
    expect(computeStars({ ...base, correct: 8, elapsedMs: 1000 })).toBe(2);
  });
  it('needs near-perfect accuracy and the target time for three', () => {
    expect(computeStars({ ...base, correct: 10, elapsedMs: 29000 })).toBe(3);
    expect(computeStars({ ...base, correct: 10, elapsedMs: 31000 })).toBe(2);
  });
  it('treats an empty attempt as a fail', () => {
    expect(computeStars({ correct: 0, total: 0, elapsedMs: 0, targetMs: 0 })).toBe(0);
  });
});

describe('unlocks and progress', () => {
  it('opens level 1 only at the start', () => {
    const p = emptyProgress();
    expect(isUnlocked(p, 1)).toBe(true);
    expect(isUnlocked(p, 2)).toBe(false);
    expect(currentLevel(p, levels)).toBe(1);
  });

  it('opens the next level after earning a star', () => {
    let p = recordLevel(emptyProgress(), 1, 0, 5000);
    expect(isUnlocked(p, 2)).toBe(false);
    p = recordLevel(p, 1, 2, 4000);
    expect(isUnlocked(p, 2)).toBe(true);
    expect(currentLevel(p, levels)).toBe(2);
  });

  it('keeps the best stars and time', () => {
    let p = recordLevel(emptyProgress(), 1, 3, 4000);
    p = recordLevel(p, 1, 1, 9000);
    expect(p.levels[1]).toEqual({ stars: 3, bestMs: 4000, plays: 2 });
  });

  it('lights letters when learned and fully when mastered', () => {
    let p = emptyProgress();
    expect(glyphState(p, levels, 'E')).toBe('off');
    p = recordLevel(p, 1, 1, 1000);
    expect(glyphState(p, levels, 'E')).toBe('learned');
    for (let i = 0; i < 8; i += 1) p = recordAttempt(p, 'E', i !== 0);
    expect(glyphState(p, levels, 'E')).toBe('mastered');
    p = recordAttempt(p, 'E', false);
    p = recordAttempt(p, 'E', false);
    expect(glyphState(p, levels, 'E')).toBe('learned');
    expect(p.glyphs.E!.recent).toHaveLength(8);
  });
});
