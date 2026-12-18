import { useState } from 'preact/hooks';
import { calibrateDashThreshold } from '../../alphabets/morse/keyer';
import { Pattern } from '../components/Pattern';
import { StraightKey } from '../components/StraightKey';
import { TopBar } from '../components/TopBar';
import { audio } from '../../io/audio';
import { navigate, settings, showToast } from '../state';

const SAMPLES = 5;

/** Records the learner's own dots and dashes and sets the dash threshold between them. */
export function Calibrate() {
  const [dots, setDots] = useState<number[]>([]);
  const [dashes, setDashes] = useState<number[]>([]);
  const [downAt, setDownAt] = useState<number | null>(null);
  const phase = dots.length < SAMPLES ? 'dot' : dashes.length < SAMPLES ? 'dash' : 'done';
  const result =
    phase === 'done' ? calibrateDashThreshold(dots, dashes, settings.value.wpm) : undefined;

  const press = () => {
    if (phase === 'done' || downAt !== null) return;
    audio.keyDown(settings.value);
    setDownAt(performance.now());
  };
  const release = () => {
    if (downAt === null) return;
    audio.keyUp();
    const ms = performance.now() - downAt;
    setDownAt(null);
    if (phase === 'dot') setDots([...dots, ms]);
    else if (phase === 'dash') setDashes([...dashes, ms]);
  };

  const save = () => {
    if (result === undefined) return;
    settings.value = { ...settings.value, dashThreshold: result };
    showToast('Manipulador calibrado');
    navigate({ name: 'settings' });
  };

  return (
    <main class="screen">
      <TopBar title="Calibrar" back={{ name: 'settings' }} />
      {phase !== 'done' ? (
        <>
          <p class="prompt">
            {phase === 'dot'
              ? `Toca ${SAMPLES} puntos, cortos y cómodos`
              : `Ahora ${SAMPLES} rayas, largas`}
          </p>
          <Pattern
            code={(phase === 'dot' ? '.' : '-').repeat(
              phase === 'dot' ? dots.length : dashes.length,
            )}
            large
            label={false}
          />
          <p class="center muted" aria-live="polite">
            {phase === 'dot' ? dots.length : dashes.length} de {SAMPLES}
          </p>
          <StraightKey down={downAt !== null} press={press} release={release} />
        </>
      ) : result === undefined ? (
        <>
          <p class="center">Tus puntos y tus rayas salieron muy parecidos. Prueba otra vez.</p>
          <button
            class="btn primary block"
            onClick={() => {
              setDots([]);
              setDashes([]);
            }}
          >
            Repetir
          </button>
        </>
      ) : (
        <>
          <p class="center">
            Tus puntos duran unos {Math.round(median(dots))} ms y tus rayas unos{' '}
            {Math.round(median(dashes))} ms. Contaré como raya todo toque de más de{' '}
            {Math.round((result * 1200) / settings.value.wpm)} ms.
          </p>
          <div class="actions">
            <button class="btn primary block" onClick={save}>
              Guardar
            </button>
            <button
              class="btn block"
              onClick={() => {
                setDots([]);
                setDashes([]);
              }}
            >
              Repetir
            </button>
          </div>
        </>
      )}
    </main>
  );
}

function median(values: number[]): number {
  const s = [...values].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m]! : (s[m - 1]! + s[m]!) / 2;
}
