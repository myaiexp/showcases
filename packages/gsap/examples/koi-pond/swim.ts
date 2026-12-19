// Swimming: a generated route per koi (a MotionPath tween over a points array), a new one chained on each completion
import { gsap } from 'gsap';
import { MotionPathPlugin } from 'gsap/MotionPathPlugin';
import type { Live } from '../../shared/live.ts';
import { pullIn, reach, type Pond, type Pt } from './geometry.ts';
import type { Koi } from './koi.ts';

gsap.registerPlugin(MotionPathPlugin);

const RAD = Math.PI / 180;
const { random } = gsap.utils;

export interface Swim {
  start(k: Koi): void;
  /** Leave the route and swim to a point; `arrive` runs when the head gets there. */
  hunt(k: Koi, x: number, y: number, arrive: () => void): void;
  /** A koi that has just finished something: take it to waiting food if there is any, else a new route. */
  free(k: Koi): void;
  /** Set by the feeder: returns true when it sent this koi to a pellet. */
  onFree: ((k: Koi) => boolean) | null;
}

export function createSwim(getPond: () => Pond, live: Live): Swim {
  const headOf = (k: Koi): Pt => ({ x: gsap.getProperty(k.proxy, 'x') as number, y: gsap.getProperty(k.proxy, 'y') as number });

  /** A wandering line: each waypoint turns at most ~70 degrees from the last, and steers home near the edge. */
  function routeFor(k: Koi, p: Pond): { pts: Pt[]; length: number } {
    const start = pullIn(p, headOf(k).x, headOf(k).y, 0.8);
    let ang = k.heading * RAD;
    const body = k.cruise / 0.42;
    const pts: Pt[] = [start, { x: start.x + Math.cos(ang) * body * 0.45, y: start.y + Math.sin(ang) * body * 0.45 }];
    for (let n = 0; n < 4; n++) {
      const from = pts[pts.length - 1]!;
      let next: Pt = from;
      for (let tries = 0; tries < 14; tries++) {
        const a = ang + random(-70, 70) * RAD;
        const dist = random(0.45, 1.3) * p.u;
        next = { x: from.x + Math.cos(a) * dist, y: from.y + Math.sin(a) * dist };
        if (reach(p, next.x, next.y) < 0.8) {
          ang = a;
          break;
        }
        // Out of the water: aim back through the middle instead
        ang = Math.atan2(p.cy - from.y, p.cx - from.x) + random(-35, 35) * RAD;
        next = pullIn(p, next.x, next.y, 0.78);
      }
      pts.push(next);
    }
    let length = 0;
    for (let i = 1; i < pts.length; i++) length += Math.hypot(pts[i]!.x - pts[i - 1]!.x, pts[i]!.y - pts[i - 1]!.y);
    return { pts, length };
  }

  const swim: Swim = {
    onFree: null,
    start(k) {
      k.route?.kill();
      k.mode = 'swim';
      const { pts, length } = routeFor(k, getPond());
      // Now and then a koi hurries: the same route at twice the pace, with a faster flap
      const speed = k.cruise * (Math.random() < 0.2 ? random(1.9, 2.4) : random(0.8, 1.15));
      k.route = live.add(
        gsap.to(k.proxy, {
          duration: (length * 1.08) / speed,
          ease: 'none',
          motionPath: { path: pts, curviness: 1.5, autoRotate: true },
          onComplete: () => {
            if (k.mode === 'swim') swim.start(k);
          },
        }),
      );
    },
    hunt(k, x, y, arrive) {
      k.route?.kill();
      k.mode = 'hunt';
      const h = headOf(k);
      const a = k.heading * RAD;
      const body = k.cruise / 0.42;
      // Out along the heading first, so the turn toward the food is a curve rather than a snap
      const ahead = { x: h.x + Math.cos(a) * body * 0.5, y: h.y + Math.sin(a) * body * 0.5 };
      const mid = { x: (ahead.x + x) / 2, y: (ahead.y + y) / 2 };
      const dist = Math.hypot(x - h.x, y - h.y) + body * 0.5;
      k.route = live.add(
        gsap.to(k.proxy, {
          duration: Math.max(0.9, dist / (k.cruise * 3.3)),
          ease: 'power1.inOut',
          overwrite: 'auto',
          motionPath: { path: [h, ahead, mid, { x, y }], curviness: 1.25, autoRotate: true },
          onComplete: arrive,
        }),
      );
    },
    free(k) {
      k.route = null;
      if (!swim.onFree?.(k)) swim.start(k);
    },
  };
  return swim;
}
