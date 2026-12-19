// Groovebox stepper: what each Sequence step fires and what it tells the view (Tone-free)
import type { Engine } from './engine.ts';
import { advance, hitsAt, type Song } from './pattern.ts';
import { BASS } from './data.ts';
import type { Show } from '../../shared/replay.ts';

/** What the view is told when a step is heard. */
export interface StepView {
  step(step: number, hits: number[], slot: number, queued: number | null): void;
}

/** Velocity of a step: the beat is strongest, offbeats a little softer. */
export const velocityAt = (step: number): number => (step % 4 === 0 ? 1 : step % 2 === 0 ? 0.85 : 0.7);

/** Points the engine's Sequence at `song`: fires voices at `time` and reports to `view` through `show`. */
export function drive(engine: Engine, song: Song, show: Show, view: StepView): void {
  engine.onStep = (time, step) => {
    const p = advance(song, step);
    const hits = hitsAt(p, step);
    for (const t of hits) engine.hit(t, time, velocityAt(step), t === BASS ? p.degrees[step]! : 0);
    const slot = song.slot;
    const queued = song.queued;
    show(time, () => view.step(step, hits, slot, queued));
  };
}
