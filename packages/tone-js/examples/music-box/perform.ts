// Music Box: the card's scripted performance: one wind of the crank, the tune, and the run down
import { TUNE } from './data.ts';
import type { Engine } from './engine.ts';
import { simulate, type Track } from './motor.ts';
import { Pins } from './pins.ts';
import type { Show } from '../../shared/replay.ts';

export const CARD_SECONDS = 10;

/** What a cue does to the picture: shared by the card and the live view. */
export interface Fx {
  pluck(step: number, tine: number, velocity: number): void;
}

/** The crank's cumulative turns at time t in the card: 2.4 smooth turns, starting at 0.25 s. */
export function cardCrank(t: number): number {
  const x = Math.min(1, Math.max(0, (t - 0.25) / 1.4));
  return 2.4 * x * x * (3 - 2 * x);
}

export const cardTrack = (): Track => simulate(cardCrank, CARD_SECONDS);

/** How hard a pin plucks: the tune sings above the arpeggio. */
export const velocityOf = (tine: number): number => (tine >= 9 ? 0.85 : 0.55);

export function perform(engine: Engine, show: Show, track: Track, fx: Fx): void {
  const pins = new Pins();
  pins.load(TUNE);
  engine.startPart((time, pin) => {
    const v = velocityOf(pin.tine);
    engine.pluck(pin.tine, time, v);
    engine.tick(time);
    show(time, () => fx.pluck(pin.step, pin.tine, v));
  });
  engine.loadPins(pins);

  // The spring motor is the Transport's tempo: the model's bpm, written as 20 Hz steps.
  const tr = engine.transport;
  track.bpm.forEach((bpm, i) => {
    if (bpm > 0) tr.bpm.setValueAtTime(bpm, i / track.hz);
  });
  if (track.startAt !== null) tr.start(track.startAt);
  if (track.stopAt !== null) tr.pause(track.stopAt);

  // The pawl clicks every eighth of a turn while the crank moves.
  let clicks = Math.floor(cardCrank(0) * 8);
  for (let t = 0; t < CARD_SECONDS; t += 0.002) {
    const n = Math.floor(cardCrank(t) * 8);
    if (n > clicks) engine.ratchet(t + 0.001);
    clicks = n;
  }
}
