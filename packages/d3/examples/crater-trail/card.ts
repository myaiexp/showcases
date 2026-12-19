// The card's script: the rim route draws itself, a walker travels it, the map zooms in and out
import * as d3 from 'd3';
import { PRESETS } from './data.ts';
import type { MapView } from './map.ts';
import type { ProfileView } from './profile.ts';
import type { Route } from './route.ts';
import type { Stage } from '../../shared/stage.ts';

const CRATER = { x: 28, y: 26 };
const HOME = { x: 34, y: 27 };

/** Runs the loop on stage timers; each step waits for the previous one's callback. */
export function runCard(stage: Stage, route: Route, map: MapView, profile: ProfileView): void {
  const rim = PRESETS.find((p) => p.id === 'rim');
  const svg = d3.select(map.node);
  const wait = (ms: number) => (next: () => void) => void stage.after(ms, next);
  const steps: ((next: () => void) => void)[] = [
    wait(700),
    (next) => {
      route.set(rim?.points ?? [], 'rim');
      map.setDraw(0);
      profile.setReveal(0);
      svg
        .transition('draw')
        .duration(2400)
        .ease(d3.easeCubicInOut)
        .tween('draw', () => (t) => {
          map.setDraw(t);
          profile.setReveal(t);
        })
        .on('end', () => {
          map.setDraw(null);
          profile.setReveal(null);
          next();
        });
    },
    wait(300),
    (next) => {
      const total = route.derived.stats?.distance ?? 0;
      svg
        .transition('walk')
        .duration(3800)
        .ease(d3.easeLinear)
        .tween('walk', () => (t) => route.setCursor(t * total))
        .on('end', next);
    },
    wait(400),
    (next) => map.zoomTo(map.focus(3.4, CRATER.x, CRATER.y), 1700, next),
    wait(1100),
    (next) => map.zoomTo(map.focus(1, HOME.x, HOME.y), 1500, next),
    (next) => {
      route.setCursor(null);
      stage.after(900, next);
    },
  ];
  const run = (i: number): void => {
    if (!stage.alive) return;
    // No step may wait forever: if its callback never comes, a timer moves the loop on.
    let moved = false;
    let cancel = (): void => {};
    const next = (): void => {
      if (moved) return;
      moved = true;
      cancel();
      run(i + 1);
    };
    cancel = stage.after(9000, next);
    steps[i % steps.length]?.(next);
  };
  run(0);
}
