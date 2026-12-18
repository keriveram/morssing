import type { AlphabetModule } from './alphabet';
import type { LevelDef } from './levels';
import { pick, shuffle, type Rng } from './random';

export type ExerciseKind = 'recognize' | 'transmit' | 'path';

export interface Exercise {
  kind: ExerciseKind;
  glyphId: string;
  /** Answer choices for `recognize` (includes the correct one, shuffled). */
  options?: string[];
}

export interface ExerciseOptions {
  kinds: readonly ExerciseKind[];
  count: number;
  /** Maximum answer choices in `recognize`. */
  choices: number;
}

export const DEFAULT_EXERCISE_OPTIONS: ExerciseOptions = {
  kinds: ['recognize'],
  count: 8,
  choices: 4,
};

/** Seconds a confident learner needs per exercise kind (base time for the third star). */
const BASE_MS: Record<ExerciseKind, number> = { recognize: 3500, transmit: 4000, path: 4000 };

/** Time that earns the third star for one exercise. */
export function targetMsFor(exercise: Exercise, alphabet: AlphabetModule): number {
  const steps = alphabet.path(exercise.glyphId).length;
  return BASE_MS[exercise.kind] + (exercise.kind === 'recognize' ? 0 : steps * 600);
}

/**
 * Builds the exercises of a lesson level. New glyphs take about half the questions
 * (each at least twice); the rest reviews earlier glyphs. Kinds rotate so every
 * enabled kind shows up.
 */
export function buildExercises(
  level: LevelDef,
  rng: Rng,
  options: Partial<ExerciseOptions> = {},
): Exercise[] {
  const { kinds, count, choices } = { ...DEFAULT_EXERCISE_OPTIONS, ...options };
  if (kinds.length === 0) throw new Error('At least one exercise kind is required');
  const fresh = level.newGlyphs.length > 0 ? level.newGlyphs : level.known;
  const review = level.known.filter((g) => !fresh.includes(g));

  const targets: string[] = [];
  const freshShare = review.length === 0 ? count : Math.max(fresh.length * 2, Math.ceil(count / 2));
  for (let i = 0; i < freshShare && targets.length < count; i += 1) {
    targets.push(fresh[i % fresh.length]!);
  }
  const reviewPool = shuffle(review, rng);
  for (let i = 0; targets.length < count; i += 1) {
    targets.push(reviewPool.length ? reviewPool[i % reviewPool.length]! : pick(fresh, rng));
  }

  const kindOrder = shuffle(kinds, rng);
  return shuffle(targets, rng).map((glyphId, i) => {
    const kind = kindOrder[i % kindOrder.length]!;
    const exercise: Exercise = { kind, glyphId };
    if (kind === 'recognize') {
      const distractors = shuffle(
        level.known.filter((g) => g !== glyphId),
        rng,
      ).slice(0, Math.max(1, choices - 1));
      exercise.options = shuffle([glyphId, ...distractors], rng);
    }
    return exercise;
  });
}
