// Euclid Orbits card performance: the preset 4 against 3 against 5 for four bars, the selection moving ring to ring
import type { Engine } from './engine.ts';
import { drive, type Hooks } from './play.ts';
import type { Show } from '../../shared/replay.ts';

/** 120 bpm: a bar is two seconds. */
export const CARD_BAR = 2;
/** The ring in focus on each bar of the card. */
export const CARD_FOCUS = [0, 3, 1, 4];

export function perform(engine: Engine, show: Show, hooks: Hooks, focus: (ring: number) => void): void {
  drive(engine, show, hooks);
  CARD_FOCUS.forEach((ring, bar) => show(bar * CARD_BAR, () => focus(ring)));
  engine.start(0);
}
