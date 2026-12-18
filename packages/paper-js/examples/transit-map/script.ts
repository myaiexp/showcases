// The card's scripted riders: random journeys, one after another, and a new city every few
import type { Stage } from '../../shared/stage.ts';
import type { Transit } from './map.ts';

export function playPreview(stage: Stage, tm: Transit): void {
  let trips = 0;
  stage.repeat(async () => {
    await stage.wait(900);
    const pair = tm.randomPair(5) ?? tm.randomPair(3) ?? tm.randomPair(1);
    if (!pair) return;
    tm.pick(pair[0]);
    await stage.wait(1000);
    tm.pick(pair[1]);
    for (let i = 0; i < 60 && (i === 0 || tm.trip.running); i++) await stage.wait(250);
    await stage.wait(1600);
    tm.clear();
    if (++trips % 3 === 0) {
      await stage.wait(700);
      tm.newCity();
    }
  }, 500);
}
