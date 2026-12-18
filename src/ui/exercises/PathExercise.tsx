import { useState } from 'preact/hooks';
import { MORSE_CODE, pathTo, type Letter } from '../../alphabets/morse';
import { Board } from '../components/Board';
import { Pattern } from '../components/Pattern';
import { boardStates } from '../state';
import { tick } from '../../io/haptics';
import type { ExerciseProps } from './types';

/** Walk the tree: tap the pads from the antenna to the letter, in order. */
export function PathExercise({ exercise, onAnswer, answered }: ExerciseProps) {
  const letter = exercise.glyphId as Letter;
  const path = pathTo(letter);
  const [marked, setMarked] = useState<Letter[]>([]);
  const [wrong, setWrong] = useState<Letter | null>(null);

  const select = (node: Letter) => {
    if (answered) return;
    const expected = path[marked.length];
    if (node === expected) {
      const next = [...marked, node];
      setMarked(next);
      tick();
      if (next.length === path.length) onAnswer(true);
    } else if (!marked.includes(node)) {
      setWrong(node);
      onAnswer(false);
    }
  };

  return (
    <>
      <p class="prompt">Camino hasta la letra {letter}</p>
      <Pattern code={MORSE_CODE[letter]} activeIndex={marked.length - 1} large />
      <Board
        states={boardStates.value}
        onSelect={select}
        marked={marked}
        wrong={wrong}
        highlight={answered && wrong ? path : []}
        hideLabels={!answered}
        label={`Toca los nodos desde la antena hasta ${letter}`}
      />
      <p class="center muted">
        En el lado derecho cada punto avanza y cada raya baja. En el izquierdo cada raya avanza y
        cada punto baja.
      </p>
    </>
  );
}
