// The card's scripted performance: intensity rises, droplets fall, two taps throw lightning, 10 s
import * as Tone from 'tone';
import type { Engine } from './engine.ts';
import type { Show } from '../../shared/replay.ts';
import { CARD_STRIKES, cardIntensity } from './weather.ts';

/** What a card's cues reach: the view, and only the view. */
export interface Sink {
  drop(x: number): void;
  strike(x: number, y: number): void;
}

const STEP = 0.4;

export function perform(e: Engine, show: Show, sink: Sink): void {
  const transport = Tone.getTransport();
  e.setIntensity(cardIntensity(0), 0, 0.01);
  e.setOdds(cardIntensity(0));
  for (let t = STEP; t < 10; t += STEP) {
    e.setIntensity(cardIntensity(t), t - STEP, STEP);
    transport.schedule(() => e.setOdds(cardIntensity(t)), t);
  }
  e.listen({ drop: (time, x) => show(time, () => sink.drop(x)), strike: () => {} });
  for (const s of CARD_STRIKES) {
    e.thunder(s.t, s.y);
    show(s.t, () => sink.strike(s.x, s.y));
  }
  e.run(false);
  transport.start(0);
}
