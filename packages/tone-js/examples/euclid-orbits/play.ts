// Euclid Orbits stepper: what heard steps, swaps and bar lines do to the picture
import type { Engine } from './engine.ts';
import type { Show } from '../../shared/replay.ts';

/** What the view is told when an audio event is heard. */
export interface Hooks {
  hit(ring: number, step: number): void;
  swap(ring: number): void;
  bar(bar: number): void;
}

/** Routes the engine's audio-time events to `hooks` at the moment they are heard. */
export function drive(engine: Engine, show: Show, hooks: Hooks): void {
  engine.onStep = (ring, time, step) => show(time, () => hooks.hit(ring, step));
  engine.onSwap = (ring, time) => show(time, () => hooks.swap(ring));
  engine.onBar = (time, bar) => show(time, () => hooks.bar(bar));
}
