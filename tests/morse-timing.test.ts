import { describe, expect, it } from 'vitest';
import { codeUnits, toneSchedule, unitMs } from '../src/alphabets/morse/timing';
import {
  Keyer,
  calibrateDashThreshold,
  classifyPress,
  type KeyerTiming,
} from '../src/alphabets/morse/keyer';
import { encodeText } from '../src/alphabets/morse/code';

const timing: KeyerTiming = { wpm: 10, dashThreshold: 2, letterGap: 3 }; // unit = 120 ms

describe('PARIS timing', () => {
  it('uses unit = 1200 / WPM', () => {
    expect(unitMs(20)).toBe(60);
    expect(unitMs(10)).toBe(120);
  });

  it('makes PARIS plus a word gap exactly 50 units', () => {
    const paris = encodeText('PARIS');
    const { total } = toneSchedule(paris, 10);
    expect(total / unitMs(10) + 7).toBe(50);
  });

  it('counts the units of one letter', () => {
    expect(codeUnits('.')).toBe(1);
    expect(codeUnits('-')).toBe(3);
    expect(codeUnits('.-')).toBe(5);
  });

  it('spaces letters by 3 units and words by 7', () => {
    const { events } = toneSchedule('. / .', 10);
    expect(events.map((e) => e.start)).toEqual([0, 8 * 120]);
    const { events: two } = toneSchedule('. .', 10);
    expect(two.map((e) => e.start)).toEqual([0, 4 * 120]);
  });
});

describe('classifyPress', () => {
  it('splits dots and dashes at the threshold', () => {
    expect(classifyPress(100, timing)).toBe('.');
    expect(classifyPress(240, timing)).toBe('.');
    expect(classifyPress(241, timing)).toBe('-');
    expect(classifyPress(400, timing)).toBe('-');
  });

  it('follows a looser tolerance', () => {
    expect(classifyPress(300, { ...timing, dashThreshold: 3 })).toBe('.');
  });
});

describe('Keyer', () => {
  it('builds a letter and closes it after the gap', () => {
    const keyer = new Keyer(timing);
    keyer.press(0);
    expect(keyer.release(100)).toEqual([{ type: 'symbol', symbol: '.', code: '.' }]);
    keyer.press(200);
    keyer.release(560);
    expect(keyer.tick(800)).toEqual([]); // 240 ms of silence < 360 ms
    expect(keyer.tick(920)).toEqual([{ type: 'letter', code: '.-', letter: 'A' }]);
    expect(keyer.pending).toBe('');
  });

  it('closes the previous letter when a press comes after the gap', () => {
    const keyer = new Keyer(timing);
    keyer.press(0);
    keyer.release(400);
    const events = keyer.press(1000);
    expect(events).toEqual([{ type: 'letter', code: '-', letter: 'T' }]);
    keyer.release(1100);
    expect(keyer.flush()).toEqual([{ type: 'letter', code: '.', letter: 'E' }]);
  });

  it('reports unknown codes', () => {
    const keyer = new Keyer(timing);
    for (let i = 0; i < 6; i += 1) {
      keyer.press(i * 200);
      keyer.release(i * 200 + 50);
    }
    expect(keyer.flush()).toEqual([{ type: 'letter', code: '......', letter: undefined }]);
  });

  it('ignores a release without a press', () => {
    expect(new Keyer(timing).release(10)).toEqual([]);
  });
});

describe('calibrateDashThreshold', () => {
  it('lands between the learner’s dots and dashes', () => {
    const t = calibrateDashThreshold([150, 160, 170], [450, 480, 500], 10)!;
    const ms = t * unitMs(10);
    expect(ms).toBeGreaterThan(170);
    expect(ms).toBeLessThan(450);
  });

  it('rejects samples that overlap the wrong way', () => {
    expect(calibrateDashThreshold([400], [200], 10)).toBeUndefined();
    expect(calibrateDashThreshold([], [200], 10)).toBeUndefined();
  });

  it('clamps extreme values', () => {
    expect(calibrateDashThreshold([10], [5000], 10)).toBe(1.86);
    expect(calibrateDashThreshold([1000], [3000], 30)).toBe(6);
  });
});
