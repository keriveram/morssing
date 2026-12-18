/** Minimum share of correct answers to pass a level (earn at least one star). */
export const PASS_ACCURACY = 0.6;
/** Share of correct answers for the second star. */
export const TWO_STAR_ACCURACY = 0.8;
/** Share of correct answers for the third star, which also needs the target time. */
export const THREE_STAR_ACCURACY = 0.95;

export interface Attempt {
  correct: number;
  total: number;
  elapsedMs: number;
  /** Time that earns the third star. */
  targetMs: number;
}

export function accuracy({ correct, total }: Pick<Attempt, 'correct' | 'total'>): number {
  return total > 0 ? correct / total : 0;
}

/**
 * Stars for a finished level:
 * 0 = not passed, 1 = passed, 2 = accurate, 3 = near-perfect and within the target time.
 */
export function computeStars(attempt: Attempt): 0 | 1 | 2 | 3 {
  const acc = accuracy(attempt);
  if (acc < PASS_ACCURACY) return 0;
  if (acc >= THREE_STAR_ACCURACY && attempt.elapsedMs <= attempt.targetMs) return 3;
  if (acc >= TWO_STAR_ACCURACY) return 2;
  return 1;
}
