import { useEffect, useState } from 'preact/hooks';
import { MORSE_CODE, type Letter } from '../../alphabets/morse';
import { Pattern } from '../components/Pattern';
import { SoundIcon } from '../components/Icons';
import { usePlayer } from '../hooks';
import type { ExerciseProps } from './types';

/** Hear (and see) a pattern, pick the letter. */
export function Recognize({ exercise, onAnswer, answered }: ExerciseProps) {
  const letter = exercise.glyphId as Letter;
  const { play, activeIndex } = usePlayer();
  const [choice, setChoice] = useState<string | null>(null);

  useEffect(() => {
    setChoice(null);
    const id = setTimeout(() => play(letter), 300);
    return () => clearTimeout(id);
  }, [exercise, letter, play]);

  const choose = (option: string) => {
    if (answered || choice) return;
    setChoice(option);
    onAnswer(option === letter);
  };

  return (
    <>
      <p class="prompt">¿Qué letra es?</p>
      <div class="card">
        <Pattern code={MORSE_CODE[letter]} activeIndex={activeIndex} large />
      </div>
      <button class="btn block" onClick={() => play(letter)}>
        <SoundIcon /> Repetir
      </button>
      <div class="options" role="group" aria-label="Opciones">
        {exercise.options!.map((option) => {
          const state =
            choice === null
              ? ''
              : option === letter
                ? 'correct'
                : option === choice
                  ? 'incorrect'
                  : '';
          return (
            <button
              key={option}
              class={`option ${state}`}
              disabled={answered && state === ''}
              onClick={() => choose(option)}
            >
              {option}
            </button>
          );
        })}
      </div>
    </>
  );
}
