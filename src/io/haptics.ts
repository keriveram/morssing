import { Capacitor } from '@capacitor/core';
import { Haptics, ImpactStyle } from '@capacitor/haptics';
import type { ToneEvent } from '../alphabets/morse/timing';

/**
 * Vibration that follows the audio. On Android (Capacitor) each tone becomes one
 * vibration scheduled at the tone's start; on the web the whole pattern goes to the
 * Vibration API in one call. Without either, this silently does nothing.
 */
const native = Capacitor.isNativePlatform();
let timers: ReturnType<typeof setTimeout>[] = [];

export const hapticsAvailable =
  native || (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function');

export function vibratePattern(events: readonly ToneEvent[], startsAt: number): void {
  cancelVibration();
  if (events.length === 0) return;
  const delay = Math.max(0, startsAt - performance.now());
  if (native) {
    timers = events.map((e) =>
      setTimeout(() => void Haptics.vibrate({ duration: Math.round(e.duration) }), delay + e.start),
    );
    return;
  }
  if (typeof navigator === 'undefined' || typeof navigator.vibrate !== 'function') return;
  const pattern: number[] = [];
  let t = 0;
  for (const e of events) {
    if (pattern.length) pattern.push(Math.round(e.start - t));
    pattern.push(Math.round(e.duration));
    t = e.start + e.duration;
  }
  timers = [setTimeout(() => navigator.vibrate(pattern), delay)];
}

export function cancelVibration(): void {
  timers.forEach(clearTimeout);
  timers = [];
  if (!native && typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
    navigator.vibrate(0);
  }
}

/** Short tap feedback (button presses, correct answers). */
export function tick(): void {
  if (native) void Haptics.impact({ style: ImpactStyle.Light });
  else if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function')
    navigator.vibrate(12);
}
