import { toneSchedule, type ToneEvent } from '../alphabets/morse/timing';

export interface ToneSettings {
  wpm: number;
  /** Tone frequency in Hz. */
  toneHz: number;
  /** 0–1. */
  volume: number;
}

/** Attack and release of every tone, to avoid clicks. */
const RAMP_S = 0.005;
/** Small lead so the first tone is not scheduled in the past. */
const LEAD_S = 0.05;

export interface Playback {
  events: ToneEvent[];
  /** `performance.now()` value at which the first tone starts. */
  startsAt: number;
  /** Total length in ms. */
  total: number;
  /** Resolves when the last tone has ended (or playback was stopped). */
  done: Promise<void>;
}

/**
 * Morse sidetone on the Web Audio API. Every tone is scheduled on the AudioContext
 * clock (sample-accurate), with 5 ms linear ramps on a gain node.
 */
export class MorseAudio {
  private ctx: AudioContext | null = null;
  private current: { osc: OscillatorNode; gain: GainNode; resolve: () => void } | null = null;
  private live: { osc: OscillatorNode; gain: GainNode } | null = null;

  get available(): boolean {
    return (
      typeof window !== 'undefined' && ('AudioContext' in window || 'webkitAudioContext' in window)
    );
  }

  /** Creates or resumes the context. Call from a user gesture (browsers require it). */
  unlock(): void {
    if (!this.available) return;
    if (!this.ctx) {
      const Ctor =
        window.AudioContext ??
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new Ctor();
    }
    if (this.ctx.state === 'suspended') void this.ctx.resume();
  }

  /** Plays Morse ("... --- ..." with "/" between words). */
  play(morse: string, settings: ToneSettings): Playback {
    this.stop();
    const { events, total } = toneSchedule(morse, settings.wpm);
    this.unlock();
    const ctx = this.ctx;
    if (!ctx) {
      return { events, total, startsAt: performance.now(), done: wait(total) };
    }
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = settings.toneHz;
    gain.gain.value = 0;
    osc.connect(gain).connect(ctx.destination);

    const t0 = ctx.currentTime + LEAD_S;
    const peak = Math.max(0, Math.min(1, settings.volume)) * 0.6;
    for (const e of events) {
      const start = t0 + e.start / 1000;
      const end = start + e.duration / 1000;
      gain.gain.setValueAtTime(0, start);
      gain.gain.linearRampToValueAtTime(peak, start + RAMP_S);
      gain.gain.setValueAtTime(peak, Math.max(start + RAMP_S, end - RAMP_S));
      gain.gain.linearRampToValueAtTime(0, end);
    }
    osc.start(t0);
    osc.stop(t0 + total / 1000 + 0.05);

    let resolve!: () => void;
    const done = new Promise<void>((r) => (resolve = r));
    osc.onended = () => {
      if (this.current?.osc === osc) this.current = null;
      resolve();
    };
    this.current = { osc, gain, resolve };
    return { events, total, startsAt: performance.now() + LEAD_S * 1000, done };
  }

  stop(): void {
    if (!this.current) return;
    const { osc, gain, resolve } = this.current;
    this.current = null;
    try {
      gain.gain.cancelScheduledValues(0);
      osc.stop();
    } catch {
      /* already stopped */
    }
    resolve();
  }

  /** Starts the live sidetone while the key is held. */
  keyDown(settings: Omit<ToneSettings, 'wpm'>): void {
    this.unlock();
    const ctx = this.ctx;
    if (!ctx || this.live) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.frequency.value = settings.toneHz;
    gain.gain.value = 0;
    osc.connect(gain).connect(ctx.destination);
    const t = ctx.currentTime;
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(Math.min(1, settings.volume) * 0.6, t + RAMP_S);
    osc.start(t);
    this.live = { osc, gain };
  }

  keyUp(): void {
    const ctx = this.ctx;
    if (!ctx || !this.live) return;
    const { osc, gain } = this.live;
    this.live = null;
    const t = ctx.currentTime;
    gain.gain.cancelScheduledValues(t);
    gain.gain.setValueAtTime(gain.gain.value, t);
    gain.gain.linearRampToValueAtTime(0, t + RAMP_S);
    osc.stop(t + RAMP_S + 0.01);
  }
}

function wait(ms: number): Promise<void> {
  return new Promise((r) => setTimeout(r, ms));
}

export const audio = new MorseAudio();
