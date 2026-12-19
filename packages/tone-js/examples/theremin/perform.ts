// The card's scripted performance: two fingers on Lissajous paths, automated with ramps at 20 Hz
import { FINGERS, FRAME_HZ, finger, span } from './gesture.ts';
import type { Engine } from './engine.ts';
import { brightnessAt, glideFor, pitchAt } from './pitch.ts';

export const CARD_SNAP = 'pentatonic';

/** Schedules both fingers' touch, glides and lift from offline time 0. */
export function perform(e: Engine): void {
  e.setWave('fattriangle');
  e.setEcho(1);
  const glide = glideFor(CARD_SNAP);
  for (let i = 0; i < FINGERS; i++) {
    const { from, to } = span(i);
    const steps = Math.round((to - from) * FRAME_HZ);
    for (let k = 0; k <= steps; k++) {
      const t = from + k / FRAME_HZ;
      const f = finger(i, t);
      const { hz } = pitchAt(f.x, CARD_SNAP);
      if (k === 0) e.attack(i, hz, brightnessAt(f.y), t);
      else e.glide(i, hz, brightnessAt(f.y), t, glide);
    }
    e.release(i, to);
  }
}
