import { useState } from 'preact/hooks';
import { hapticsAvailable } from '../../io/haptics';
import { TopBar } from '../components/TopBar';
import { usePlayer } from '../hooks';
import { LIMITS, DEFAULT_SETTINGS, type Settings as SettingsT } from '../settings';
import { navigate, resetProgress, settings, showToast } from '../state';

type NumericKey = keyof typeof LIMITS;

function Slider({
  name,
  label,
  format = (v) => String(v),
}: {
  name: NumericKey;
  label: string;
  format?: (v: number) => string;
}) {
  const { min, max, step } = LIMITS[name];
  const value = settings.value[name];
  const id = `setting-${name}`;
  return (
    <div class="field">
      <label for={id}>
        {label} <output for={id}>{format(value)}</output>
      </label>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onInput={(e) => {
          const v = Number((e.currentTarget as HTMLInputElement).value);
          settings.value = { ...settings.value, [name]: v } as SettingsT;
        }}
      />
    </div>
  );
}

export function Settings() {
  const { play } = usePlayer();
  const [confirmReset, setConfirmReset] = useState(false);
  const s = settings.value;

  return (
    <main class="screen">
      <TopBar title="Ajustes" />

      <section class="card field" aria-labelledby="sound-title">
        <h3 id="sound-title">Sonido</h3>
        <Slider name="wpm" label="Velocidad" format={(v) => `${v} PPM`} />
        <Slider name="toneHz" label="Tono" format={(v) => `${v} Hz`} />
        <Slider name="volume" label="Volumen" format={(v) => `${Math.round(v * 100)} %`} />
        <button class="btn" onClick={() => play('PARIS')}>
          Probar
        </button>
        <label class="switch">
          Vibración
          <input
            type="checkbox"
            checked={s.vibration}
            disabled={!hapticsAvailable}
            onChange={(e) =>
              (settings.value = { ...s, vibration: (e.currentTarget as HTMLInputElement).checked })
            }
          />
        </label>
        {!hapticsAvailable && <p class="muted">Este dispositivo no permite vibración.</p>}
      </section>

      <section class="card field" aria-labelledby="key-title">
        <h3 id="key-title">Manipulador</h3>
        <Slider
          name="dashThreshold"
          label="Raya desde"
          format={(v) => `${v.toFixed(1)} unidades · ${Math.round((v * 1200) / s.wpm)} ms`}
        />
        <Slider
          name="letterGap"
          label="Pausa que cierra la letra"
          format={(v) => `${v.toFixed(1)} unidades · ${Math.round((v * 1200) / s.wpm)} ms`}
        />
        <button class="btn" onClick={() => navigate({ name: 'calibrate' })}>
          Calibrar con mis toques
        </button>
      </section>

      <section class="card field" aria-labelledby="game-title">
        <h3 id="game-title">Juego</h3>
        <Slider name="bossEvery" label="Jefe cada" format={(v) => `${v} niveles`} />
      </section>

      <div class="actions">
        <button
          class="btn"
          onClick={() => {
            settings.value = { ...DEFAULT_SETTINGS };
            showToast('Ajustes restaurados');
          }}
        >
          Restaurar ajustes
        </button>
        <button
          class="btn"
          style={confirmReset ? { borderColor: 'var(--bad)', color: 'var(--bad)' } : undefined}
          onClick={() => {
            if (!confirmReset) return setConfirmReset(true);
            resetProgress();
            setConfirmReset(false);
            showToast('Progreso reiniciado');
          }}
        >
          {confirmReset ? 'Toca otra vez para borrar todo' : 'Reiniciar progreso'}
        </button>
      </div>
    </main>
  );
}
