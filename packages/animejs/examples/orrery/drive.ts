// Orrery drive: one master timeline holds every moving part, so the whole machine is a function of its time
import { createTimeline, svg, utils } from 'animejs';
import type { AnimationParams, Timeline } from 'animejs';
import { DRIVE_MS, TRAINS, YEARS, YEAR_MS } from './data.ts';
import type { Body, Scene } from './scene.ts';

type Tween = { from: number; to: number; modifier: unknown };
type TweenFn = (el: Element, i: number, n: number) => Tween;

/** createMotionPath makes one lap per tween; this stretches it to `count` laps, wrapping around the path. */
function laps(track: SVGPathElement, phase: number, count: number): AnimationParams {
  const along = svg.createMotionPath(track, Math.max(phase, 1e-6))!;
  const stretch = (fn: unknown): TweenFn => (el, i, n) => {
    const tween = (fn as TweenFn)(el, i, n);
    return { ...tween, to: tween.to * count };
  };
  return { translateX: stretch(along.translateX), translateY: stretch(along.translateY) } as unknown as AnimationParams;
}

export interface Drive {
  tl: Timeline;
  /** World position of a body at drive time `t` (ms), straight from its path: no layout needed. */
  at: (body: Body, t: number) => { x: number; y: number };
}

export function createDrive(scene: Scene): Drive {
  const tl = createTimeline({ autoplay: false, defaults: { ease: 'linear', duration: DRIVE_MS } });

  for (const body of scene.bodies) {
    const p = body.data;
    // Planet: laps in the true ratio of its period to the drive length, started at its own phase
    tl.add(body.g, { ...laps(body.track, p.phase, YEARS / p.period) }, 0);
    // The moon's orbit group rides inside the planet's group, so it is carried along for free
    if (p.moon && body.moon) {
      const moonEl = body.moon.g.querySelector('.moon')!;
      tl.add(moonEl, { ...laps(body.moon.track, (0.2 + p.phase) % 1, YEARS / p.moon.period) }, 0);
    }
  }

  // Gears: each turns by the drive's ratio, reversing at every mesh
  const lead = new Map<number, number>(); // teeth of each train's drive gear
  const seen = new Map<number, number>(); // how many gears of each train we have placed
  for (const g of scene.gears) {
    const k = seen.get(g.train) ?? 0;
    seen.set(g.train, k + 1);
    if (g.first) lead.set(g.train, g.teeth);
    const turns = TRAINS[g.train]!.turns * (lead.get(g.train)! / g.teeth) * (k % 2 === 0 ? 1 : -1);
    tl.add(g.spin, { rotate: [g.rot0, g.rot0 + turns * 360] }, 0);
  }

  // The sun's rays turn slowly, the year dial's hand once per Earth year
  tl.add(scene.sunRays, { rotate: [0, 360 * 3] }, 0);
  tl.add(scene.hand, { rotate: [0, 360 * YEARS] }, 0);

  const at = (body: Body, t: number): { x: number; y: number } => {
    const p = body.data;
    const length = body.track.getTotalLength();
    const lap = utils.clamp(t, 0, DRIVE_MS) / YEAR_MS / p.period + p.phase;
    const pt = body.track.getPointAtLength((((lap % 1) + 1) % 1) * length);
    const a = (p.rot * Math.PI) / 180;
    return { x: pt.x * Math.cos(a) - pt.y * Math.sin(a), y: pt.x * Math.sin(a) + pt.y * Math.cos(a) };
  };
  return { tl, at };
}
