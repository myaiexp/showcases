// Groovebox card performance: pattern A for two bars, B for two, with a bass cutoff sweep, 8 s
import * as Tone from 'tone';
import type { Engine } from './engine.ts';
import { MACROS } from './data.ts';
import { queueSlot, type Song } from './pattern.ts';
import { drive, type StepView } from './play.ts';
import type { Show } from '../../shared/replay.ts';

export const CARD_SECONDS = 8;
/** 120 bpm: four bars of two seconds. */
export const CARD_TEMPO = 0.5;

export function perform(engine: Engine, show: Show, song: Song, view: StepView): void {
  for (const m of MACROS) engine.macro(m.id, m.id === 'tempo' ? CARD_TEMPO : m.start, { at: 0, ramp: 0.001 });
  // The bass filter opens over the first two bars, then closes again over the last two.
  engine.macro('cutoff', 0.25, { at: 0, ramp: 0.001 });
  engine.macro('cutoff', 0.85, { at: 0.02, ramp: 3.6 });
  engine.macro('cutoff', 0.4, { at: 4, ramp: 3.6 });

  drive(engine, song, show, view);
  // Pattern B is asked for on the last beat of bar two and takes over at the bar line.
  Tone.getTransport().schedule(() => queueSlot(song, 1), '1:3:2');
  engine.start(0);
}
