// The card's scripted performance: a 20 Hz steering loop on the Transport, from the same functions the picture uses
import type { Aim, Engine } from './engine.ts';
import { advance, aim as aimScanner, audioWindow, detuneFor, newScanner, PITCHES, type Scanner } from './grains.ts';
import { DRIFTS } from './data.ts';
import { CARD_SECONDS, FINGERS, FRAME_HZ, finger, modeAt } from './script.ts';

/** What the grain player of finger `i` should do while its scanner is aimed as `s` (shared with the live view). */
export function aimFor(s: Scanner, i: number, pitch: number, duration: number): Aim {
  const win = audioWindow(s, duration);
  return {
    loopStart: win.start,
    loopEnd: win.end,
    grain: s.grain,
    rate: s.rate,
    detune: detuneFor(i, pitch),
    pan: Math.max(-0.8, Math.min(0.8, (s.x - 0.5) * 1.4)),
  };
}

/** Schedules the whole card on the engine's Transport; the render ends at CARD_SECONDS. */
export function perform(e: Engine): void {
  const scanners = Array.from({ length: FINGERS }, () => newScanner());
  const was = [false, false];
  e.transport.scheduleRepeat((time) => {
    const t = time;
    const mode = modeAt(t);
    for (let i = 0; i < FINGERS; i++) {
      const f = finger(i, t);
      const s = scanners[i]!;
      aimScanner(s, f.x, f.y, { freeze: mode.freeze, rate: DRIFTS[mode.drift]!.rate, reverse: mode.reverse, duration: e.duration });
      advance(s, 1 / FRAME_HZ);
      if (f.down) {
        e.aim(i, aimFor(s, i, PITCHES[mode.pitch]!, e.duration));
        if (!was[i]) e.press(i, time);
      } else if (was[i]) e.lift(i, time);
      was[i] = f.down;
    }
    e.setReverse(mode.reverse);
  }, 1 / FRAME_HZ, 0, CARD_SECONDS);
  e.transport.start(0);
}
