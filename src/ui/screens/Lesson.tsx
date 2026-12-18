import { useEffect, useState } from 'preact/hooks';
import { MORSE_CODE, pathTo, type Letter } from '../../alphabets/morse';
import { Board } from '../components/Board';
import { Pattern } from '../components/Pattern';
import { TopBar } from '../components/TopBar';
import { usePlayer } from '../hooks';
import { boardStates, levels, navigate } from '../state';
import { SoundIcon } from '../components/Icons';

export function Lesson({ levelNumber }: { levelNumber: number }) {
  const level = levels.value.find((l) => l.number === levelNumber)!;
  const letters = level.newGlyphs as Letter[];
  const [selected, setSelected] = useState<Letter>(letters[0]!);
  const { play, activeIndex } = usePlayer();
  const path = pathTo(selected);
  const activeLetter = activeIndex >= 0 ? path[activeIndex] : null;

  useEffect(() => {
    const id = setTimeout(() => play(selected), 400);
    return () => clearTimeout(id);
  }, [selected, play]);

  return (
    <main class="screen">
      <TopBar title={`Nivel ${level.number}`} />
      <p class="prompt">Letras nuevas</p>
      <div class="field">
        {letters.map((letter) => (
          <button
            key={letter}
            class={`card letter-card ${letter === selected ? 'selected' : ''}`}
            aria-label={`${letter}. Escuchar`}
            onClick={() => (letter === selected ? play(letter) : setSelected(letter))}
          >
            <span class="big-letter">{letter}</span>
            <Pattern
              code={MORSE_CODE[letter]}
              activeIndex={letter === selected ? activeIndex : -1}
              large
            />
            <span class="icon-btn" aria-hidden="true" style={{ marginLeft: 'auto' }}>
              <SoundIcon />
            </span>
          </button>
        ))}
      </div>
      <Board states={boardStates.value} highlight={path} active={activeLetter ?? null} />
      <p class="center muted">
        Desde la antena, a la derecha están las letras que empiezan con punto y a la izquierda las
        que empiezan con raya. Cada símbolo es un paso del camino.
      </p>
      <div class="actions">
        <button
          class="btn primary block"
          onClick={() => navigate({ name: 'play', level: level.number })}
        >
          Practicar
        </button>
      </div>
    </main>
  );
}
