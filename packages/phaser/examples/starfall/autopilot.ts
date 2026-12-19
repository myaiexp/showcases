// Starfall autopilot: scores nearby points by predicted sparks, picks the safest
import { LiveWindow, near, posAt } from './sparks.ts';
import type { Spark } from './storm.ts';
import { COMET_SPEED, EDGE, type Intent } from './types.ts';
import { FIELD } from './storm.ts';

/** What the autopilot may look at. */
export interface View {
  x: number;
  y: number;
  /** Layer time, ms. */
  t: number;
  /** This tick's length, seconds. */
  dt: number;
  sparks: readonly Spark[];
  win: LiveWindow;
}

/** How far ahead (s) the pilot looks, which distances (units) and how many directions it tries. */
interface Plan {
  look: number[];
  rings: number[];
  angles: number;
  /** Seconds between decisions. */
  every: number;
}
const FULL: Plan = { look: [0.06, 0.12, 0.2, 0.3, 0.45, 0.65], rings: [14, 30, 55, 90, 140, 220], angles: 16, every: 0.06 };
/** The card's pilot: a third of the work, since a card shares the page with others. */
const LITE: Plan = { look: [0.08, 0.18, 0.3, 0.5], rings: [20, 55, 110, 180], angles: 14, every: 0.08 };
const CAP = 800;
const SPEED = COMET_SPEED;
const HOME = { x: FIELD.w / 2, y: FIELD.h * 0.68 };

/** Cost of passing a spark at distance d: a wall inside the touch distance, a falling slope out to 70. */
const danger = (d: number): number => (d < 15 ? 600 : d < 70 ? ((70 - d) / 55) ** 2 * 5 : 0);

export class Autopilot {
  private readonly out: Intent = { dx: 0, dy: 0 };
  private readonly nearIdx = new Int32Array(CAP);
  private readonly p = { x: 0, y: 0 };
  /** Predicted positions of the near sparks at each look time: [k][j] x then y. */
  private readonly pos: Float32Array;
  private readonly plan: Plan;
  private readonly rad = new Float32Array(CAP);
  private tx = HOME.x;
  private ty = HOME.y;
  private cooldown = 0;
  private n = 0;

  constructor(lite = false) {
    this.plan = lite ? LITE : FULL;
    this.pos = new Float32Array(this.plan.look.length * CAP * 2);
  }

  /** Forgets the last round's goal: the next think() decides at once from where the comet is. */
  reset(): void {
    this.tx = HOME.x;
    this.ty = HOME.y;
    this.cooldown = 0;
    this.n = 0;
  }

  /** Picks a goal every ~60 ms (the pilot reacts, it does not twitch) and walks toward it. */
  think(v: View): Intent {
    this.cooldown -= v.dt;
    if (this.cooldown <= 0) {
      this.cooldown = this.plan.every;
      this.n = near(v.sparks, v.win, v.t + 300, v.x, v.y, 350, this.nearIdx);
      this.predict(v);
      this.choose(v);
    }
    const dx = this.tx - v.x;
    const dy = this.ty - v.y;
    const d = Math.hypot(dx, dy);
    const step = Math.min(d, SPEED * v.dt);
    this.out.dx = d > 0.001 ? (dx / d) * step : 0;
    this.out.dy = d > 0.001 ? (dy / d) * step : 0;
    return this.out;
  }

  /** Where the pilot would stand by the next look, for debugging and tests. */
  get goal(): { x: number; y: number } {
    return { x: this.tx, y: this.ty };
  }

  private choose(v: View): void {
    let best = Infinity;
    let bx = v.x;
    let by = v.y;
    for (let i = -1; i < this.plan.rings.length * this.plan.angles; i++) {
      let cx = v.x;
      let cy = v.y;
      if (i >= 0) {
        const a = ((i % this.plan.angles) / this.plan.angles) * Math.PI * 2;
        const r = this.plan.rings[Math.floor(i / this.plan.angles)]!;
        cx = Math.min(FIELD.w - EDGE, Math.max(EDGE, v.x + Math.cos(a) * r));
        cy = Math.min(FIELD.h - EDGE, Math.max(EDGE, v.y + Math.sin(a) * r));
      }
      const c = this.cost(v, cx, cy);
      if (c < best) {
        best = c;
        bx = cx;
        by = cy;
      }
    }
    this.tx = bx;
    this.ty = by;
  }

  private predict(v: View): void {
    for (let j = 0; j < this.n; j++) this.rad[j] = 4.5 * v.sparks[this.nearIdx[j]!]!.size;
    for (let k = 0; k < this.plan.look.length; k++) {
      const base = k * CAP * 2;
      for (let j = 0; j < this.n; j++) {
        posAt(v.sparks[this.nearIdx[j]!]!, v.t + this.plan.look[k]! * 1000, this.p);
        this.pos[base + j * 2] = this.p.x;
        this.pos[base + j * 2 + 1] = this.p.y;
      }
    }
  }

  private cost(v: View, cx: number, cy: number): number {
    const dx = cx - v.x;
    const dy = cy - v.y;
    const dist = Math.hypot(dx, dy);
    let cost = dist * 0.01 + Math.hypot(cx - HOME.x, cy - HOME.y) * 0.04;
    const edge = Math.min(cx, FIELD.w - cx, cy, FIELD.h - cy);
    if (edge < 110) cost += (110 - edge) * 0.5;
    for (let k = 0; k < this.plan.look.length; k++) {
      const tau = this.plan.look[k]!;
      const reach = Math.min(dist, SPEED * tau);
      const px = dist > 0 ? v.x + (dx / dist) * reach : v.x;
      const py = dist > 0 ? v.y + (dy / dist) * reach : v.y;
      const base = k * CAP * 2;
      for (let j = 0; j < this.n; j++) {
        const ex = this.pos[base + j * 2]! - px;
        const ey = this.pos[base + j * 2 + 1]! - py;
        const d2 = ex * ex + ey * ey;
        if (d2 < 4900) cost += danger(Math.sqrt(d2) - this.rad[j]!) * 1;
      }
    }
    return cost;
  }
}
