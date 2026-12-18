import { describe, expect, it } from 'vitest';
import { LETTERS, morseAlphabet } from '../src/alphabets/morse';
import { awardBadges, newBadges, type BadgeContext } from '../src/core/badges';
import { bossTargetWpm, bossTimeLimitMs, pickBossPhrase } from '../src/core/boss';
import { buildLevels } from '../src/core/levels';
import { emptyProgress, recordAttempt, recordLevel, type Progress } from '../src/core/progress';
import { createRng } from '../src/core/random';
import { dayKey, liveStreak, registerActivity, emptyStreak } from '../src/core/streak';

const levels = buildLevels(morseAlphabet);
const ctx = (progress: Progress): BadgeContext => ({ progress, levels, glyphIds: LETTERS });

describe('boss phrases', () => {
  it('only uses letters already learned', () => {
    for (const boss of levels.filter((l) => l.kind === 'boss')) {
      for (let seed = 0; seed < 20; seed += 1) {
        const phrase = pickBossPhrase(morseAlphabet, boss.known, boss.bossIndex!, createRng(seed));
        expect(phrase.length).toBeGreaterThan(0);
        for (const c of phrase.replace(/ /g, '')) expect(boss.known).toContain(c);
      }
    }
  });

  it('falls back to letter groups when no word fits', () => {
    const phrase = pickBossPhrase(morseAlphabet, ['E', 'T'], 0, createRng(1));
    expect(phrase).toMatch(/^[ET]+( [ET]+)*$/);
  });

  it('raises the target speed with each boss', () => {
    expect(bossTargetWpm(0)).toBe(5);
    expect(bossTargetWpm(1)).toBeGreaterThan(bossTargetWpm(0));
    expect(bossTargetWpm(99)).toBe(20);
  });

  it('gives more time to longer phrases and less at higher speeds', () => {
    const short = bossTimeLimitMs('TE', morseAlphabet, 10);
    const long = bossTimeLimitMs('TE AMO', morseAlphabet, 10);
    expect(long).toBeGreaterThan(short);
    expect(bossTimeLimitMs('TE AMO', morseAlphabet, 20)).toBeLessThan(long);
    // "TE" = T (3+3) + E (1+3) = 10 units; 120 ms × 10 × 2.5 + 4 s
    expect(short).toBe(7000);
  });
});

describe('streak', () => {
  const day = (d: number) => new Date(2026, 11, d, 10);

  it('grows on consecutive days and restarts after a gap', () => {
    let s = registerActivity(emptyStreak(), day(1));
    s = registerActivity(s, day(1));
    expect(s.current).toBe(1);
    s = registerActivity(s, day(2));
    s = registerActivity(s, day(3));
    expect(s).toEqual({ current: 3, best: 3, lastDay: '2026-12-03' });
    s = registerActivity(s, day(6));
    expect(s).toEqual({ current: 1, best: 3, lastDay: '2026-12-06' });
  });

  it('crosses month and year boundaries', () => {
    let s = registerActivity(emptyStreak(), new Date(2026, 11, 31));
    s = registerActivity(s, new Date(2027, 0, 1));
    expect(s.current).toBe(2);
  });

  it('shows zero once a day is missed', () => {
    const s = registerActivity(emptyStreak(), day(1));
    expect(liveStreak(s, day(2))).toBe(1);
    expect(liveStreak(s, day(3))).toBe(0);
    expect(dayKey(day(9))).toBe('2026-12-09');
  });
});

describe('badges', () => {
  it('awards the first badges as the course starts', () => {
    let p = emptyProgress();
    expect(newBadges(ctx(p))).toEqual([]);
    p = recordLevel(p, 1, 3, 1000);
    expect(newBadges(ctx(p))).toEqual(['first-contact', 'clean-signal']);
    p = awardBadges(p, newBadges(ctx(p)), new Date(2026, 11, 18));
    expect(newBadges(ctx(p))).toEqual([]);
    expect(Object.keys(p.badges)).toEqual(['first-contact', 'clean-signal']);
  });

  it('awards the final prize only when the whole plate is mastered', () => {
    let p = emptyProgress();
    for (const l of levels) p = recordLevel(p, l.number, 2, 1000);
    expect(newBadges(ctx(p))).toContain('engraved-plate');
    expect(newBadges(ctx(p))).toContain('radio-operator');
    expect(newBadges(ctx(p))).not.toContain('lit-plate');
    for (const g of LETTERS) for (let i = 0; i < 8; i += 1) p = recordAttempt(p, g, true);
    expect(newBadges(ctx(p))).toContain('lit-plate');
  });

  it('reads the best streak', () => {
    const p = { ...emptyProgress(), streak: { current: 1, best: 7, lastDay: null } };
    expect(newBadges(ctx(p))).toEqual(expect.arrayContaining(['streak-3', 'streak-7']));
  });
});
