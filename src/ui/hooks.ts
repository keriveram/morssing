import { useCallback, useEffect, useRef, useState } from 'preact/hooks';
import { encodeText } from '../alphabets/morse/code';
import { playMorse } from './state';

/**
 * Plays Morse and reports which symbol is sounding, so patterns and the board can
 * flash in step with the audio.
 */
export function usePlayer() {
  const [activeIndex, setActiveIndex] = useState(-1);
  const [playing, setPlaying] = useState(false);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  const clear = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  };

  useEffect(() => clear, []);

  const play = useCallback((text: string, { raw = false } = {}) => {
    clear();
    const morse = raw ? text : encodeText(text);
    const playback = playMorse(morse);
    const delay = Math.max(0, playback.startsAt - performance.now());
    setPlaying(true);
    playback.events.forEach((e, i) => {
      timers.current.push(setTimeout(() => setActiveIndex(i), delay + e.start));
      timers.current.push(setTimeout(() => setActiveIndex(-1), delay + e.start + e.duration));
    });
    timers.current.push(
      setTimeout(
        () => {
          setPlaying(false);
          setActiveIndex(-1);
        },
        delay + playback.total + 30,
      ),
    );
    return playback;
  }, []);

  return { play, activeIndex, playing };
}

/** Runs `fn` after `ms`, cancelling on unmount or when deps change. */
export function useTimeout(fn: () => void, ms: number | null, deps: unknown[] = []) {
  useEffect(() => {
    if (ms === null) return;
    const id = setTimeout(fn, ms);
    return () => clearTimeout(id);
  }, [ms, ...deps]);
}
