import { useState } from 'preact/hooks';
import { decodeText, encodeText, normalizeText } from '../../alphabets/morse/code';
import { letterGapMs } from '../../alphabets/morse/keyer';
import { SoundIcon } from '../components/Icons';
import { StraightKey, useKeyer } from '../components/StraightKey';
import { TopBar } from '../components/TopBar';
import { usePlayer } from '../hooks';
import { keyerTiming } from '../settings';
import { settings } from '../state';

type Mode = 'text' | 'morse' | 'key';

const MODES: { id: Mode; label: string }[] = [
  { id: 'text', label: 'Texto → Morse' },
  { id: 'morse', label: 'Morse → texto' },
  { id: 'key', label: 'Manipulador' },
];

/** Free practice: translator in both directions and free sending with the key. */
export function Practice() {
  const [mode, setMode] = useState<Mode>('text');
  return (
    <main class="screen">
      <TopBar title="Práctica libre" />
      <div class="row" role="tablist" aria-label="Modo">
        {MODES.map((m) => (
          <button
            key={m.id}
            role="tab"
            aria-selected={mode === m.id}
            class={`btn ${mode === m.id ? 'primary' : ''}`}
            style={{ padding: '0 8px', fontSize: '1rem' }}
            onClick={() => setMode(m.id)}
          >
            {m.label}
          </button>
        ))}
      </div>
      {mode === 'text' && <TextToMorse />}
      {mode === 'morse' && <MorseToText />}
      {mode === 'key' && <FreeKey />}
    </main>
  );
}

function TextToMorse() {
  const [text, setText] = useState('Hola mundo');
  const { play, playing } = usePlayer();
  const morse = encodeText(text);
  return (
    <>
      <label class="field">
        <span class="prompt">Escribe en español</span>
        <textarea
          value={text}
          maxLength={200}
          onInput={(e) => setText((e.currentTarget as HTMLTextAreaElement).value)}
        />
      </label>
      <div class="card">
        <p class="typed" style={{ fontSize: '1.2rem', letterSpacing: '0.1em' }} aria-live="polite">
          {morse || '—'}
        </p>
        <p class="center muted">{normalizeText(text)}</p>
      </div>
      <button
        class="btn primary block"
        disabled={!morse || playing}
        onClick={() => play(morse, { raw: true })}
      >
        <SoundIcon /> Escuchar
      </button>
    </>
  );
}

function MorseToText() {
  const [morse, setMorse] = useState('.... --- .-.. .- / -- ..- -. -.. ---');
  const { play, playing } = usePlayer();
  const clean = morse.replace(/[^.\-/\s]/g, '');
  const append = (s: string) => setMorse((m) => m + s);
  return (
    <>
      <label class="field">
        <span class="prompt">Puntos, rayas, espacio entre letras y / entre palabras</span>
        <textarea
          value={morse}
          inputMode="none"
          onInput={(e) => setMorse((e.currentTarget as HTMLTextAreaElement).value)}
        />
      </label>
      <div class="row">
        <button class="btn" onClick={() => append('.')} aria-label="Punto">
          ·
        </button>
        <button class="btn" onClick={() => append('-')} aria-label="Raya">
          –
        </button>
        <button class="btn" onClick={() => append(' ')} aria-label="Fin de letra">
          ␣
        </button>
        <button class="btn" onClick={() => append(' / ')} aria-label="Fin de palabra">
          /
        </button>
        <button class="btn" onClick={() => setMorse((m) => m.slice(0, -1))} aria-label="Borrar">
          ⌫
        </button>
      </div>
      <div class="card">
        <p class="typed" aria-live="polite">
          {decodeText(clean) || '—'}
        </p>
      </div>
      <button
        class="btn primary block"
        disabled={!clean.trim() || playing}
        onClick={() => play(clean, { raw: true })}
      >
        <SoundIcon /> Escuchar
      </button>
    </>
  );
}

function FreeKey() {
  const [text, setText] = useState('');
  const [lastAt, setLastAt] = useState<number | null>(null);
  const key = useKeyer((event) => {
    if (event.type !== 'letter') return;
    const now = performance.now();
    // A pause of about 7 units (more than twice the letter gap) starts a new word.
    const wordGap = letterGapMs(keyerTiming(settings.value)) * (7 / 3);
    setText((t) => {
      const spaced = t && lastAt !== null && now - lastAt > wordGap ? `${t} ` : t;
      return spaced + (event.letter ?? '?');
    });
    setLastAt(now);
  });
  return (
    <>
      <p class="prompt">Transmite libremente; la app traduce</p>
      <div class="card">
        <p class="typed" aria-live="polite">
          {text || '—'}
        </p>
        <p class="center muted" aria-hidden="true">
          {key.pending || '\u00a0'}
        </p>
      </div>
      <StraightKey down={key.down} press={key.press} release={key.release} />
      <div class="row">
        <button class="btn" onClick={() => setText((t) => (t.endsWith(' ') || !t ? t : `${t} `))}>
          Espacio
        </button>
        <button
          class="btn"
          onClick={() => {
            setText('');
            key.reset();
          }}
        >
          Limpiar
        </button>
      </div>
    </>
  );
}
