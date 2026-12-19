// The card's performance: a scripted head turn, one called firefly and a chorus, with positions placed at 30 Hz
import type { Engine } from './engine.ts';
import { CARD_SECONDS, FLY_COUNT, PLACE_HZ } from './data.ts';
import { yawAt } from './flight.ts';
import { newPose, poseAt } from './scene.ts';
import type { Show } from '../../shared/replay.ts';

const CALLED = 1;
const CALL_AT = 3.3;
const CHORUS_AT = 5;

/** Call times per firefly, which the picture shares with the sound. */
export const CARD_CALLS: readonly (readonly number[])[] = Array.from({ length: FLY_COUNT }, (_, i) => (i === CALLED ? [CALL_AT, CHORUS_AT] : [CHORUS_AT]));

export interface Fx {
  flash(i: number): void;
  ring(i: number): void;
}

export function perform(e: Engine, show: Show, fx: Fx): void {
  e.onChirp = (i, time) => show(time, () => fx.flash(i));
  const pose = newPose();
  const step = 1 / PLACE_HZ;
  for (let k = 0; k * step <= CARD_SECONDS; k++) {
    const t = k * step;
    poseAt(t, yawAt(t), CARD_CALLS, pose);
    for (let i = 0; i < FLY_COUNT; i++) {
      const h = pose.heads[i]!;
      e.place(i, h.x, h.y, h.f, t, k === 0 ? 0 : step);
    }
  }
  // Booked from the Transport, in time order with the loops, so a voice sings freely until its call
  // and the call and chorus are only ever booked forward of what a voice already has.
  e.at(CALL_AT - 0.05, () => {
    const at = e.call(CALLED, CALL_AT);
    show(at, () => fx.ring(CALLED));
  });
  e.at(CHORUS_AT - 0.45, () => {
    e.chorus(CHORUS_AT);
    show(CHORUS_AT, () => {
      for (let i = 0; i < FLY_COUNT; i++) fx.ring(i);
    });
  });
  e.start();
}
