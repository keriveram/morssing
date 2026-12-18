import type { AlphabetModule } from './alphabet';
import { pick, shuffle, type Rng } from './random';

/** Target speed of a boss: starts slow and rises with every boss beaten. */
export function bossTargetWpm(bossIndex: number): number {
  return Math.min(20, 5 + 2 * Math.max(0, bossIndex));
}

/** Longest phrase (in letters, without spaces) a boss may ask for. */
export function bossMaxLetters(bossIndex: number): number {
  return Math.min(16, 6 + 3 * Math.max(0, bossIndex));
}

const fits = (text: string, known: ReadonlySet<string>) =>
  [...text.replace(/ /g, '')].every((c) => known.has(c));
const letterCount = (text: string) => text.replace(/ /g, '').length;

/**
 * Picks a boss phrase using only known glyphs: a curated phrase if one fits, otherwise
 * a combination of known words, otherwise random groups of known letters.
 */
export function pickBossPhrase(
  alphabet: AlphabetModule,
  known: readonly string[],
  bossIndex: number,
  rng: Rng,
): string {
  const set = new Set(known);
  const max = bossMaxLetters(bossIndex);
  const phrases = alphabet.phrases.filter((p) => fits(p, set) && letterCount(p) <= max);
  if (phrases.length > 0) return pick(phrases, rng);

  const words = shuffle(
    alphabet.words.filter((w) => fits(w, set) && w.length <= max),
    rng,
  );
  const chosen: string[] = [];
  for (const w of words) {
    if (chosen.includes(w)) continue;
    if (letterCount([...chosen, w].join(' ')) > max) continue;
    chosen.push(w);
    if (chosen.length === 3 || letterCount(chosen.join(' ')) >= max - 2) break;
  }
  if (chosen.length >= 2 || (chosen.length === 1 && chosen[0]!.length >= 4))
    return chosen.join(' ');

  const groups: string[] = [];
  const target = Math.min(max, 8);
  while (letterCount(groups.join(' ')) < target) {
    groups.push(Array.from({ length: 3 }, () => pick(known, rng)).join(''));
  }
  return groups.join(' ');
}

/**
 * Time allowed for a boss phrase: the time it takes at the target speed, times a slack
 * factor for touch input, plus a fixed reaction allowance.
 */
export function bossTimeLimitMs(
  phrase: string,
  alphabet: AlphabetModule,
  targetWpm: number,
  { slack = 2.5, reactionMs = 4000 } = {},
): number {
  const words = phrase.split(' ').filter(Boolean);
  let units = 0;
  for (const word of words) for (const c of word) units += alphabet.duration(c);
  units += 4 * Math.max(0, words.length - 1); // 3-unit letter gap already counted; word gap is 7
  return Math.round(units * (1200 / targetWpm) * slack + reactionMs);
}
