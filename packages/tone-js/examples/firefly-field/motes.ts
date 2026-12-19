// Silent far-off fireflies, purely visual: a pooled drift of dim lights that gives the meadow depth
import { project, toHead } from './flight.ts';

const COUNT = 22;
const TAU = Math.PI * 2;

interface Mote {
  bearing: number;
  speed: number;
  radius: number;
  height: number;
  rate: number;
  phase: number;
  /** 0 warm .. 1 green. */
  hue: number;
}

export class Motes {
  private readonly motes: Mote[];

  constructor() {
    let s = 91;
    const r = (): number => {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };
    this.motes = Array.from({ length: COUNT }, () => ({
      bearing: r() * TAU - Math.PI,
      speed: (r() - 0.5) * 0.05,
      radius: 13 + r() * 14,
      height: -0.8 + r() * 1.2,
      rate: 0.5 + r() * 1.3,
      phase: r() * TAU,
      hue: r(),
    }));
  }

  /** Draws them (the caller has 'lighter' compositing on); `k` scales sizes with the canvas. */
  draw(ctx: CanvasRenderingContext2D, w: number, h: number, yaw: number, clock: number, k: number): void {
    for (const m of this.motes) {
      const b = m.bearing + m.speed * clock;
      const bob = 0.12 * Math.sin(clock * 0.4 + m.phase);
      const p = toHead({ x: m.radius * Math.sin(b), y: m.height + bob, z: m.radius * Math.cos(b) }, yaw);
      const s = project(p, w, h);
      if (!s || s.sx < -20 || s.sx > w + 20) continue;
      // A slow blink that is mostly dark, like the real thing.
      const blink = Math.max(0, Math.sin(clock * m.rate + m.phase)) ** 3;
      const a = 0.1 + 0.4 * blink;
      const reach = (3 + 5 * blink) * k;
      const rgb = m.hue < 0.5 ? '255, 220, 140' : '190, 240, 160';
      const g = ctx.createRadialGradient(s.sx, s.sy, 0, s.sx, s.sy, reach);
      g.addColorStop(0, `rgba(${rgb}, ${a.toFixed(3)})`);
      g.addColorStop(1, `rgba(${rgb}, 0)`);
      ctx.fillStyle = g;
      ctx.fillRect(s.sx - reach, s.sy - reach, reach * 2, reach * 2);
    }
  }
}
