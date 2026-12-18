import { useMemo, useRef, useState } from 'preact/hooks';
import type { ComponentType } from 'preact';
import { LETTERS, type Letter } from '../../alphabets/morse';
import { buildExercises, targetMsFor, type ExerciseKind } from '../../core/exercises';
import { createRng } from '../../core/random';
import { recordAttempt, recordLevel } from '../../core/progress';
import { computeStars } from '../../core/scoring';
import { TopBar } from '../components/TopBar';
import { Recognize } from '../exercises/Recognize';
import { Transmit } from '../exercises/Transmit';
import { PathExercise } from '../exercises/PathExercise';
import type { ExerciseProps } from '../exercises/types';
import { alphabet, boardStates, levels, navigate, progress } from '../state';
import { tick } from '../../io/haptics';

const COMPONENTS: Partial<Record<ExerciseKind, ComponentType<ExerciseProps>>> = {
  recognize: Recognize,
  transmit: Transmit,
  path: PathExercise,
};

export const ENABLED_KINDS = Object.keys(COMPONENTS) as ExerciseKind[];

const FEEDBACK_MS = { good: 700, bad: 1500 };

export function Play({ levelNumber }: { levelNumber: number }) {
  const level = levels.value.find((l) => l.number === levelNumber)!;
  const exercises = useMemo(
    () =>
      buildExercises(level, createRng(Date.now()), {
        kinds: ENABLED_KINDS,
        count: level.kind === 'boss' ? 12 : 8,
      }),
    [level],
  );
  const [index, setIndex] = useState(0);
  const [feedback, setFeedback] = useState<'good' | 'bad' | null>(null);
  const correct = useRef(0);
  const elapsed = useRef(0);
  const shownAt = useRef(performance.now());
  const before = useRef(boardStates.value);

  const exercise = exercises[index]!;
  const Component = COMPONENTS[exercise.kind]!;

  const finish = () => {
    const targetMs = exercises.reduce((sum, e) => sum + targetMsFor(e, alphabet), 0);
    const result = {
      correct: correct.current,
      total: exercises.length,
      elapsedMs: Math.round(elapsed.current),
      targetMs,
    };
    const stars = computeStars(result);
    progress.value = recordLevel(progress.value, level.number, stars, result.elapsedMs);
    const after = boardStates.value;
    const newlyLit = LETTERS.filter((l: Letter) => after[l] !== before.current[l]);
    navigate({
      name: 'results',
      level: level.number,
      result: { ...result, stars, newlyLit, newBadges: [] },
    });
  };

  const onAnswer = (ok: boolean) => {
    elapsed.current += performance.now() - shownAt.current;
    if (ok) {
      correct.current += 1;
      tick();
    }
    progress.value = recordAttempt(progress.value, exercise.glyphId, ok);
    setFeedback(ok ? 'good' : 'bad');
    setTimeout(
      () => {
        setFeedback(null);
        if (index + 1 >= exercises.length) finish();
        else {
          setIndex(index + 1);
          shownAt.current = performance.now();
        }
      },
      ok ? FEEDBACK_MS.good : FEEDBACK_MS.bad,
    );
  };

  return (
    <main class="screen">
      <TopBar title={`Nivel ${level.number}`} back={{ name: 'home' }}>
        <span class="chip">
          {index + 1}/{exercises.length}
        </span>
      </TopBar>
      <div
        class="progress-bar"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={exercises.length}
        aria-valuenow={index}
      >
        <div style={{ width: `${(index / exercises.length) * 100}%` }} />
      </div>
      <Component key={index} exercise={exercise} onAnswer={onAnswer} answered={feedback !== null} />
      <p class={`feedback ${feedback ?? ''}`} role="status" aria-live="polite">
        {feedback === 'good' ? '¡Bien!' : feedback === 'bad' ? `Era ${exercise.glyphId}` : ''}
      </p>
    </main>
  );
}
