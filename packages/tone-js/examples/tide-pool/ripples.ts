// Ripples: a fixed pool of expanding rings, each in the colour of its note's pitch class
import type { Geo } from './pool.ts';
import { toPx } from './pool.ts';

export const MAX_RIPPLES = 48;
const LIFE = 4;

interface Ripple {
  live: boolean;
  u: number;
  v: number;
  hue: number;
  amp: number;
  age: number;
}

export class Ripples {
  private readonly pool: Ripple[] = Array.from({ length: MAX_RIPPLES }, () => ({ live: false, u: 0, v: 0, hue: 0, amp: 0, age: 0 }));
  private next = 0;

  /** Starts a ripple, taking a free slot or the oldest one. */
  add(u: number, v: number, hue: number, amp: number): void {
    let k = this.pool.findIndex((r) => !r.live);
    if (k < 0) {
      k = this.next;
      this.next = (this.next + 1) % MAX_RIPPLES;
    }
    Object.assign(this.pool[k]!, { live: true, u, v, hue, amp, age: 0 });
  }

  clear(): void {
    for (const r of this.pool) r.live = false;
  }

  get active(): number {
    return this.pool.filter((r) => r.live).length;
  }

  draw(ctx: CanvasRenderingContext2D, g: Geo, dt: number): void {
    ctx.lineCap = 'round';
    for (const r of this.pool) {
      if (!r.live) continue;
      r.age += dt;
      const p = r.age / LIFE;
      if (p >= 1) {
        r.live = false;
        continue;
      }
      const [x, y] = toPx(g, r.u, r.v);
      const fade = (1 - p) ** 1.6;
      for (let ring = 0; ring < 3; ring++) {
        const q = p - ring * 0.07;
        if (q <= 0) continue;
        const rad = g.unit * (0.02 + 0.5 * (1 - (1 - q) ** 2));
        ctx.strokeStyle = `hsla(${r.hue} 75% ${70 - ring * 8}% / ${fade * r.amp * (1 - ring * 0.3)})`;
        ctx.lineWidth = 2.2 - ring * 0.6;
        ctx.beginPath();
        ctx.arc(x, y, rad, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
  }
}
