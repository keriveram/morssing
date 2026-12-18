import { useState } from 'preact/hooks';
import { MORSE_CODE, type Letter } from '../../alphabets/morse';
import { Pattern } from '../components/Pattern';
import { StraightKey, useKeyer } from '../components/StraightKey';
import { usePlayer } from '../hooks';
import type { ExerciseProps } from './types';

/** See a letter, send it with the straight key. */
export function Transmit({ exercise, onAnswer, answered }: ExerciseProps) {
  const letter = exercise.glyphId as Letter;
  const code = MORSE_CODE[letter];
  const [sent, setSent] = useState<string | null>(null);
  const [hint, setHint] = useState(false);
  const { play, activeIndex } = usePlayer();
  const key = useKeyer((event) => {
    if (event.type !== 'letter' || sent !== null || answered) return;
    setSent(event.code);
    onAnswer(event.code === code);
  }, !answered);

  const shown = sent ?? key.pending;
  return (
    <>
      <p class="prompt">Transmite la letra</p>
      <div class="big-letter center" style={{ margin: '0 auto' }}>
        {letter}
      </div>
      <div class="card">
        {hint || sent !== null ? (
          <Pattern code={code} activeIndex={activeIndex} large />
        ) : (
          <Pattern code={shown} large label={false} />
        )}
        {sent !== null && sent !== code && (
          <p class="center muted">
            Enviaste: <Pattern code={sent} />
          </p>
        )}
      </div>
      <StraightKey down={key.down} press={key.press} release={key.release} disabled={answered} />
      <div class="row">
        <button
          class="btn"
          disabled={answered}
          onClick={() => {
            setHint(true);
            play(letter);
          }}
        >
          Pista
        </button>
        <button class="btn" disabled={answered || key.pending === ''} onClick={key.reset}>
          Borrar
        </button>
      </div>
    </>
  );
}
