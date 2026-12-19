// Patrols as a pure function of time: a guard's place and facing, a camera's swivel, a laser's blink
import type { Pt } from './vision.ts';
import { angleDiff } from './vision.ts';

export interface PatrolDef {
  /** Tile coordinates (cell centres are +0.5). */
  route: readonly (readonly [number, number])[];
  /** A closed loop, or there-and-back. */
  loop: boolean;
  /** Tiles per second. */
  speed: number;
  /** Rest at each corner and end, while the guard turns to the next leg. */
  pause: number;
  /** Where in its cycle the guard starts, ms. */
  phase?: number;
}

export interface Pose extends Pt {
  facing: number;
}

export interface Patrol {
  /** Milliseconds for one full cycle. */
  readonly period: number;
  at(t: number): Pose;
}

interface Leg {
  from: Pt;
  to: Pt;
  len: number;
  angle: number;
  /** When the leg starts within the cycle, and its travel time. */
  start: number;
  move: number;
}

/** The cycle of waypoints: a loop closes on itself, a line goes out and back. */
function cycle(def: PatrolDef): Pt[] {
  const pts = def.route.map(([x, y]) => ({ x: x + 0.5, y: y + 0.5 }));
  if (def.loop) return pts;
  return pts.concat(pts.slice(1, -1).reverse());
}

export function compilePatrol(def: PatrolDef): Patrol {
  const pts = cycle(def);
  const legs: Leg[] = [];
  let clock = 0;
  for (let i = 0; i < pts.length; i++) {
    const from = pts[i]!;
    const to = pts[(i + 1) % pts.length]!;
    const len = Math.hypot(to.x - from.x, to.y - from.y);
    const move = (len / def.speed) * 1000;
    legs.push({ from, to, len, angle: Math.atan2(to.y - from.y, to.x - from.x), start: clock, move });
    clock += move + def.pause;
  }
  const period = clock;
  return {
    period,
    at(t) {
      let c = (((t + (def.phase ?? 0)) % period) + period) % period;
      let i = legs.findIndex((l) => c >= l.start && c < l.start + l.move + def.pause);
      if (i < 0) i = 0;
      const l = legs[i]!;
      c -= l.start;
      if (c < l.move) {
        const k = l.len === 0 ? 0 : c / l.move;
        return { x: l.from.x + (l.to.x - l.from.x) * k, y: l.from.y + (l.to.y - l.from.y) * k, facing: l.angle };
      }
      // At the end of the leg: turn towards the next one while resting.
      const next = legs[(i + 1) % legs.length]!;
      let turn = angleDiff(l.angle, next.angle);
      if (Math.abs(Math.abs(turn) - Math.PI) < 1e-6) turn = Math.PI;
      const k = def.pause === 0 ? 1 : Math.min(1, (c - l.move) / (def.pause * 0.8));
      const ease = k * k * (3 - 2 * k);
      return { x: l.to.x, y: l.to.y, facing: l.angle + turn * ease };
    },
  };
}

export interface CameraDef {
  /** The floor tile the camera hangs over. */
  at: readonly [number, number];
  /** Degrees: the middle of the sweep and half its width. */
  mid: number;
  sweep: number;
  /** Milliseconds for there and back. */
  period: number;
  phase?: number;
}

export function cameraPose(def: CameraDef, t: number): Pose {
  const k = Math.sin(((t + (def.phase ?? 0)) / def.period) * Math.PI * 2);
  return { x: def.at[0] + 0.5, y: def.at[1] + 0.5, facing: ((def.mid + def.sweep * k) * Math.PI) / 180 };
}

export interface LaserDef {
  /** The tiles the beam crosses, end to end (a straight run). */
  from: readonly [number, number];
  to: readonly [number, number];
  on: number;
  off: number;
  phase?: number;
}

/** True while the beam is lit. */
export function laserOn(def: LaserDef, t: number): boolean {
  const period = def.on + def.off;
  return ((((t + (def.phase ?? 0)) % period) + period) % period) < def.on;
}

/** The tiles of a laser's run. */
export function laserCells(def: LaserDef): [number, number][] {
  const out: [number, number][] = [];
  const dx = Math.sign(def.to[0] - def.from[0]);
  const dy = Math.sign(def.to[1] - def.from[1]);
  let x = def.from[0];
  let y = def.from[1];
  for (;;) {
    out.push([x, y]);
    if (x === def.to[0] && y === def.to[1]) break;
    x += dx;
    y += dy;
  }
  return out;
}
