// The Auto progression on a Part and a puck Loop, shared by the card's performance and the live Auto mode
import * as Tone from 'tone';
import { CHORD_S, PROGRESSION } from './data.ts';
import type { Engine } from './engine.ts';
import { autoPuck } from './formants.ts';
import type { Show } from '../../shared/replay.ts';

export const CARD_SECONDS = 10;
/** The puck is steered this often (a 32nd note at the choir's tempo). */
const STEP_S = 60 / 72 / 8;

export interface AutoHooks {
  /** A chord starts (a view cue). */
  chord(pad: number): void;
  /** The Auto puck moved (a view cue). */
  puck(x: number, y: number): void;
  /** True while a finger holds the puck: Auto then leaves the formants alone. */
  hold?(): boolean;
}

export interface Auto {
  stop(): void;
}

/** Schedules Auto on `e`'s Transport from `at` (transport time). Does not start the Transport. */
export function startAuto(e: Engine, show: Show, hooks: AutoHooks): Auto {
  const events = PROGRESSION.map((p, i) => ({ time: `${Math.floor(i / 2)}:${(i % 2) * 2}`, pad: p.pad }));
  const part = new Tone.Part<{ time: string; pad: number }>((time, ev) => {
    e.sing(ev.pad, time, CHORD_S * 0.96);
    show(time, () => hooks.chord(ev.pad));
  }, events);
  part.loop = true;
  part.loopEnd = `${PROGRESSION.length / 2}m`;
  part.start(0);

  const loop = new Tone.Loop((time) => {
    // The path is read off the Transport's own clock, so it stays with the chords across stops.
    const p = autoPuck(e.transport.getSecondsAtTime(time));
    if (!hooks.hold?.()) e.puck(p.x, p.y, time, STEP_S * 1.5);
    show(time, () => hooks.puck(p.x, p.y));
  }, STEP_S);
  loop.start(0);

  return {
    stop() {
      part.dispose();
      loop.dispose();
    },
  };
}

/** The card: Auto from the top, the Transport started offline. */
export function perform(e: Engine, show: Show, hooks: AutoHooks): void {
  const p = autoPuck(0);
  e.puck(p.x, p.y, 0, 0.001);
  startAuto(e, show, hooks);
  e.transport.start(0);
}
