// Bounce Garden card: the scripted garden, pre-simulated for 8 s with notes at each impact's time
import { DEFAULT_BPM, GARDEN, dropPlan } from './data.ts';
import type { Engine, Kind } from './engine.ts';
import { midiToHz, noteForLength } from './scale.ts';
import { Sim, type Impact } from './sim.ts';

export const CARD_SECONDS = 8;
/** The last drop leaves time for its cascade to be heard before the loop restarts. */
const DROP_UNTIL = CARD_SECONDS - 2.4;

/** A sim loaded with the garden and every scripted drop queued: the same for audio and picture. */
export function cardSim(sim: Sim = new Sim(), aspect = 9 / 16): Sim {
  sim.reset();
  sim.setAspect(aspect);
  sim.setLedges(GARDEN);
  for (const d of dropPlan(DEFAULT_BPM, DROP_UNTIL)) sim.queueDrop(d.t, d.dropper);
  return sim;
}

/** How loud and where an impact sounds: velocity from speed, pan from x. */
export function voiceOf(i: Impact): { vel: number; pan: number } {
  return { vel: Math.min(1, Math.max(0.15, (i.speed / 1.4) ** 0.8)), pan: (i.x - 0.5) * 1.6 };
}

/** The card's performance, simulated in the card's own measured aspect (height / width). */
export function perform(engine: Engine, aspect = 9 / 16): void {
  engine.setTempo(DEFAULT_BPM);
  for (const i of cardSim(new Sim(), aspect).advanceTo(CARD_SECONDS)) {
    const { vel, pan } = voiceOf(i);
    engine.hit(i.t, i.dropper as Kind, midiToHz(noteForLength(i.len, 0)), vel, pan);
  }
}
