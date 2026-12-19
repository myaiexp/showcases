// The card's scripted performance: the pool fills at 0, creatures drift and sing, three pebbles land on the 16th grid
import { Drift } from './creatures.ts';
import { BAR, CARD_PEBBLES, CARD_SECONDS, CHORDS, CREATURES, PEBBLE_HI, PEBBLE_LO } from './data.ts';
import type { Engine } from './engine.ts';
import { pebbleTone } from './harmony.ts';

/** What the card's picture does at each cue. */
export interface Sink {
  pulse(creature: number, midi: number): void;
  ripple(u: number, v: number, midi: number): void;
}

const STEP = BAR / 16;
const PAN_EVERY = 0.5;

/** Schedules the whole performance from offline time 0. */
export function perform(e: Engine, show: (time: number, fn: () => void) => void, sink: Sink): void {
  Object.assign(e.hooks, {
    note: (i: number, midi: number, time: number) => show(time, () => sink.pulse(i, midi)),
  });
  e.setTide(0.55);
  e.setDepth(0.6);
  e.start(0);
  // Pan each creature to where the picture has it, twice a second.
  const drift = new Drift();
  for (let t = 0; t < CARD_SECONDS; t += PAN_EVERY) {
    CREATURES.forEach((_, i) => e.pan(i, drift.at(i, t + PAN_EVERY).u * 0.85, t, PAN_EVERY));
  }
  for (const p of CARD_PEBBLES) {
    const t = Math.ceil(p.t / STEP) * STEP;
    const chord = CHORDS[Math.floor(t / (BAR * 2)) % CHORDS.length]!;
    const midi = pebbleTone(chord, Math.min(1, Math.hypot(p.u, p.v)), PEBBLE_LO, PEBBLE_HI);
    e.pebble(midi, p.u * 0.85, t, 0.7);
    show(t, () => sink.ripple(p.u, p.v, midi));
  }
}
