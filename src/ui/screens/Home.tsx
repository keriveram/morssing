import { LETTERS } from '../../alphabets/morse';
import { currentLevel, isUnlocked, totalStars } from '../../core/progress';
import { FINAL_BADGE } from '../../core/badges';
import { liveStreak } from '../../core/streak';
import { Board } from '../components/Board';
import { GearIcon, Stars } from '../components/Icons';
import { boardStates, levels, navigate, progress } from '../state';

export function Home() {
  const p = progress.value;
  const all = levels.value;
  const current = currentLevel(p, all);
  const states = boardStates.value;
  const lit = LETTERS.filter((l) => states[l] !== 'off').length;
  const next = all.find((l) => l.number === current)!;
  const streak = liveStreak(p.streak, new Date());
  const complete = Boolean(p.badges[FINAL_BADGE]);
  const open = (n: number) => {
    const level = all.find((l) => l.number === n)!;
    navigate(level.kind === 'boss' ? { name: 'boss', level: n } : { name: 'lesson', level: n });
  };

  return (
    <main class="screen">
      <header class="topbar">
        <h1>Morssing</h1>
        <div class="chips">
          <span class="chip" aria-label={`${totalStars(p)} estrellas`}>
            ★ {totalStars(p)}
          </span>
          <button
            class="chip"
            style={{ background: 'none', font: 'inherit', cursor: 'pointer' }}
            aria-label={`Racha de ${streak} días. Ver insignias`}
            onClick={() => navigate({ name: 'badges' })}
          >
            ϟ {streak}
          </button>
        </div>
        <button
          class="icon-btn"
          aria-label="Ajustes"
          onClick={() => navigate({ name: 'settings' })}
        >
          <GearIcon />
        </button>
      </header>

      <Board states={states} label={`Placa: ${lit} de 26 letras encendidas`} />
      <p class={`center ${complete ? '' : 'muted'}`} aria-hidden={!complete}>
        {complete ? '¡Placa completa encendida!' : `${lit} / 26 letras en la placa`}
      </p>

      <button class="btn primary block" onClick={() => open(current)}>
        {next.kind === 'boss'
          ? `Nivel ${current}: jefe`
          : `Nivel ${current}: ${next.newGlyphs.join(' · ')}`}
      </button>

      <div class="row">
        <button class="btn" onClick={() => navigate({ name: 'practice' })}>
          Práctica libre
        </button>
        <button class="btn" onClick={() => navigate({ name: 'badges' })}>
          Insignias
        </button>
      </div>

      <section aria-labelledby="levels-title" class="field">
        <h3 id="levels-title">Niveles</h3>
        <div class="levels">
          {all.map((level) => {
            const unlocked = isUnlocked(p, level.number);
            const record = p.levels[level.number];
            const name = level.kind === 'boss' ? 'Jefe' : level.newGlyphs.join(' ');
            return (
              <button
                key={level.number}
                class={`level ${level.kind} ${level.number === current ? 'current' : ''}`}
                disabled={!unlocked}
                aria-label={`Nivel ${level.number}, ${level.kind === 'boss' ? 'jefe' : `letras ${name}`}${unlocked ? `, ${record?.stars ?? 0} estrellas` : ', bloqueado'}`}
                onClick={() => open(level.number)}
              >
                <span>{name}</span>
                <small>
                  <Stars count={record?.stars ?? 0} />
                </small>
              </button>
            );
          })}
        </div>
      </section>
    </main>
  );
}
