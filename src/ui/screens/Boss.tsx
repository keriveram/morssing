import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { MORSE_CODE, type Letter } from '../../alphabets/morse';
import { bossTargetWpm, bossTimeLimitMs, pickBossPhrase } from '../../core/boss';
import { createRng } from '../../core/random';
import { recordAttempt } from '../../core/progress';
import { tick } from '../../io/haptics';
import { Pattern } from '../components/Pattern';
import { StraightKey, useKeyer } from '../components/StraightKey';
import { TopBar } from '../components/TopBar';
import { usePlayer } from '../hooks';
import { alphabet, boardStates, completeLevel, levels, progress } from '../state';

/** Boss level: send a short Spanish phrase with the straight key before time runs out. */
export function Boss({ levelNumber }: { levelNumber: number }) {
  const level = levels.value.find((l) => l.number === levelNumber)!;
  const bossIndex = level.bossIndex ?? 0;
  const phrase = useMemo(
    () => pickBossPhrase(alphabet, level.known, bossIndex, createRng(Date.now())),
    [level, bossIndex],
  );
  const wpm = bossTargetWpm(bossIndex);
  const limitMs = bossTimeLimitMs(phrase, alphabet, wpm);
  const letters = useMemo(
    () => [...phrase].map((c, i) => ({ c, i })).filter(({ c }) => c !== ' '),
    [phrase],
  );

  const [started, setStarted] = useState(false);
  const [pos, setPos] = useState(0);
  const [misses, setMisses] = useState<number[]>([]);
  const [triesHere, setTriesHere] = useState(0);
  const [flash, setFlash] = useState(false);
  const [now, setNow] = useState(0);
  const startAt = useRef(0);
  const before = useRef(boardStates.value);
  const done = useRef(false);
  const posRef = useRef(0);
  const missesRef = useRef<number[]>([]);
  posRef.current = pos;
  missesRef.current = misses;
  const { play, playing } = usePlayer();

  const remaining = Math.max(0, limitMs - now);
  const current = letters[pos]?.c as Letter | undefined;

  const finish = (timeout: boolean) => {
    if (done.current) return;
    done.current = true;
    const elapsed = Math.min(limitMs, performance.now() - startAt.current);
    const firstTry = letters.length - new Set(missesRef.current).size;
    completeLevel(
      level.number,
      {
        correct: timeout ? Math.min(posRef.current, firstTry) : firstTry,
        total: letters.length,
        elapsedMs: Math.round(elapsed),
        targetMs: Math.round(limitMs * 0.7),
      },
      before.current,
      { failed: timeout },
    );
  };

  useEffect(() => {
    if (!started) return;
    const id = setInterval(() => {
      const t = performance.now() - startAt.current;
      setNow(t);
      if (t >= limitMs) finish(true);
    }, 100);
    return () => clearInterval(id);
  }, [started]);

  const key = useKeyer((event) => {
    if (event.type !== 'letter' || !current || done.current) return;
    const ok = event.code === MORSE_CODE[current];
    if (triesHere === 0) progress.value = recordAttempt(progress.value, current, ok);
    if (ok) {
      tick();
      setTriesHere(0);
      const next = pos + 1;
      setPos(next);
      if (next >= letters.length) finish(false);
    } else {
      setMisses((m) => (m.includes(pos) ? m : [...m, pos]));
      setTriesHere((t) => t + 1);
      setFlash(true);
      setTimeout(() => setFlash(false), 400);
    }
  }, started);

  const seconds = Math.ceil(remaining / 1000);

  return (
    <main class="screen">
      <TopBar title={`Jefe · nivel ${level.number}`}>
        {started && (
          <span
            class={`timer ${remaining < 5000 ? 'low' : ''}`}
            role="timer"
            aria-label={`${seconds} segundos`}
          >
            {seconds}s
          </span>
        )}
      </TopBar>

      <p class="typed" aria-label={`Frase: ${phrase}`}>
        {[...phrase].map((c, i) => {
          const li = letters.findIndex((l) => l.i === i);
          const cls =
            c === ' '
              ? ''
              : li < pos
                ? misses.includes(li)
                  ? 'err'
                  : ''
                : li === pos
                  ? flash
                    ? 'err'
                    : 'pulse'
                  : 'todo';
          return (
            <span key={i} class={cls}>
              {c === ' ' ? '\u00a0' : c}
            </span>
          );
        })}
      </p>

      {!started ? (
        <>
          <p class="center">
            Transmite la frase antes de que se acabe el tiempo. Velocidad objetivo: {wpm} PPM.
            Tienes {Math.round(limitMs / 1000)} segundos.
          </p>
          <div class="actions">
            <button class="btn block" disabled={playing} onClick={() => play(phrase)}>
              Escuchar la frase
            </button>
            <button
              class="btn primary block"
              onClick={() => {
                startAt.current = performance.now();
                setStarted(true);
              }}
            >
              Empezar
            </button>
          </div>
        </>
      ) : (
        <>
          <div class="card">
            {triesHere >= 2 && current ? (
              <Pattern code={MORSE_CODE[current]} large />
            ) : (
              <Pattern code={key.pending} large label={false} />
            )}
          </div>
          <StraightKey down={key.down} press={key.press} release={key.release} />
          <button class="btn" disabled={key.pending === ''} onClick={key.reset}>
            Borrar
          </button>
        </>
      )}
    </main>
  );
}
