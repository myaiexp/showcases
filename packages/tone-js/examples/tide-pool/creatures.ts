// Creature drift: each creature wanders around an anchor as a pure function of time; dragging moves the anchor
import { CREATURES } from './data.ts';

export interface Spot {
  u: number;
  v: number;
}

/** Slow incommensurate sines per creature: x/y frequencies (rad/s) and phases. */
const WAVES = CREATURES.map((_, i) => ({
  fu: 0.17 + i * 0.043,
  fv: 0.13 + i * 0.037,
  pu: i * 1.7,
  pv: i * 2.9 + 0.8,
}));

export const LIMIT = 0.86;
const clamp = (x: number): number => Math.min(LIMIT, Math.max(-LIMIT, x));

export class Drift {
  private readonly anchors: Spot[] = CREATURES.map((c) => ({ u: c.home[0], v: c.home[1] }));

  /** Offset from the anchor at time `t`. */
  private orbit(i: number, t: number): Spot {
    const w = WAVES[i]!;
    const r = CREATURES[i]!.roam;
    return {
      u: r * (Math.sin(w.fu * t + w.pu) + 0.3 * Math.sin(2.31 * w.fu * t + w.pv)) / 1.3,
      v: r * (Math.sin(w.fv * t + w.pv) + 0.3 * Math.sin(1.93 * w.fv * t + w.pu)) / 1.3,
    };
  }

  at(i: number, t: number): Spot {
    const a = this.anchors[i]!;
    const o = this.orbit(i, t);
    return { u: clamp(a.u + o.u), v: clamp(a.v + o.v) };
  }

  /** Puts creature `i` at (u, v) at time `t`; it keeps drifting from there. */
  place(i: number, t: number, u: number, v: number): void {
    const o = this.orbit(i, t);
    this.anchors[i] = { u: clamp(u) - o.u, v: clamp(v) - o.v };
  }
}
