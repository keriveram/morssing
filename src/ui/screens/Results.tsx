import { accuracy } from '../../core/scoring';
import { Board } from '../components/Board';
import { Stars } from '../components/Icons';
import { boardStates, levels, navigate, type LevelResult } from '../state';

export function Results({ levelNumber, result }: { levelNumber: number; result: LevelResult }) {
  const all = levels.value;
  const level = all.find((l) => l.number === levelNumber)!;
  const next = all.find((l) => l.number === levelNumber + 1);
  const passed = result.stars > 0;
  const replay =
    level.kind === 'boss'
      ? { name: 'boss' as const, level: levelNumber }
      : { name: 'play' as const, level: levelNumber };
  const goNext = () =>
    next &&
    navigate(
      next.kind === 'boss'
        ? { name: 'boss', level: next.number }
        : { name: 'lesson', level: next.number },
    );

  return (
    <main class="screen">
      <h2 class="center">{passed ? `Nivel ${levelNumber} superado` : 'Casi'}</h2>
      <div class="result-stars">
        <Stars count={result.stars} />
      </div>
      <div class="stats">
        <div>
          <strong>{Math.round(accuracy(result) * 100)}%</strong>
          <span>Precisión</span>
        </div>
        <div>
          <strong>
            {result.correct}/{result.total}
          </strong>
          <span>Aciertos</span>
        </div>
        <div>
          <strong>{(result.elapsedMs / 1000).toFixed(1)} s</strong>
          <span>Tiempo</span>
        </div>
      </div>
      {!passed && (
        <p class="center muted">Necesitas 60 % de aciertos para abrir el siguiente nivel.</p>
      )}
      {result.stars > 0 && result.stars < 3 && (
        <p class="center muted">
          Tres estrellas: 95 % de aciertos en menos de {Math.round(result.targetMs / 1000)} s.
        </p>
      )}
      {result.newlyLit.length > 0 && (
        <p class="center" role="status">
          Se encendió en la placa: {result.newlyLit.join(', ')}
        </p>
      )}
      {result.newBadges.includes('Placa encendida') && (
        <p class="center" role="status">
          <strong>Encendiste la placa completa.</strong> Dominas las 26 letras.
        </p>
      )}
      {result.newBadges.length > 0 && (
        <p class="center" role="status">
          Insignia nueva: {result.newBadges.join(', ')}
        </p>
      )}
      <Board states={boardStates.value} highlight={result.newlyLit} />
      <div class="actions">
        {passed && next && (
          <button class="btn primary block" onClick={goNext}>
            Siguiente nivel
          </button>
        )}
        <div class="row">
          <button class="btn" onClick={() => navigate(replay)}>
            Repetir
          </button>
          <button class="btn" onClick={() => navigate({ name: 'home' })}>
            Inicio
          </button>
        </div>
      </div>
    </main>
  );
}
