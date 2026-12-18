import { useEffect, useRef, useState } from 'preact/hooks';
import { Keyer, type KeyerEvent } from '../../alphabets/morse/keyer';
import { audio } from '../../io/audio';
import { keyerTiming } from '../settings';
import { settings } from '../state';

/**
 * Straight-key input: one big button, short press = dot, long press = dash.
 * Works with touch, mouse and the space bar. Emits keyer events (symbols and letters).
 */
export function useKeyer(onEvent: (event: KeyerEvent) => void, enabled = true) {
  const keyer = useRef(new Keyer(keyerTiming(settings.value)));
  const handler = useRef(onEvent);
  handler.current = onEvent;
  const [down, setDown] = useState(false);
  const [pending, setPending] = useState('');

  useEffect(() => {
    keyer.current.setTiming(keyerTiming(settings.value));
  }, [settings.value]);

  const emit = (events: KeyerEvent[]) => {
    for (const e of events) handler.current(e);
    setPending(keyer.current.pending);
  };

  useEffect(() => {
    if (!enabled) return;
    const id = setInterval(() => emit(keyer.current.tick(performance.now())), 25);
    return () => clearInterval(id);
  }, [enabled]);

  const press = () => {
    if (!enabled || keyer.current.isDown) return;
    const s = settings.value;
    audio.keyDown(s);
    if (s.vibration && typeof navigator !== 'undefined' && navigator.vibrate)
      navigator.vibrate(400);
    setDown(true);
    emit(keyer.current.press(performance.now()));
  };

  const release = () => {
    if (!keyer.current.isDown) return;
    audio.keyUp();
    if (typeof navigator !== 'undefined' && navigator.vibrate) navigator.vibrate(0);
    setDown(false);
    emit(keyer.current.release(performance.now()));
  };

  useEffect(() => {
    if (!enabled) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' && !e.repeat) {
        e.preventDefault();
        press();
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        e.preventDefault();
        release();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      release();
    };
  }, [enabled]);

  const reset = () => {
    keyer.current.reset();
    setPending('');
  };

  return { down, pending, press, release, reset };
}

export function StraightKey({
  down,
  press,
  release,
  disabled = false,
  label = 'Manipulador',
}: {
  down: boolean;
  press: () => void;
  release: () => void;
  disabled?: boolean;
  label?: string;
}) {
  return (
    <button
      class={`key ${down ? 'down' : ''}`}
      disabled={disabled}
      aria-label={`${label}: mantén pulsado, corto para punto y largo para raya. También con la barra espaciadora.`}
      onPointerDown={(e) => {
        (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
        e.preventDefault();
        press();
      }}
      onPointerUp={release}
      onPointerCancel={release}
      onLostPointerCapture={release}
      onContextMenu={(e) => e.preventDefault()}
      onKeyDown={(e) => {
        if (e.key === 'Enter') e.preventDefault();
      }}
    >
      {label}
    </button>
  );
}
