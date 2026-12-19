// Bounce Garden canvas: night garden, grass that sways to the sound, shivering ledges, glowing balls
import type { Fit } from '../../shared/canvas.ts';
import { DROPPERS, PALETTE } from './data.ts';
import { BALL_R, DROPPER_X, DROPPER_Y, type Ledge, type Sim } from './sim.ts';

export interface Draft {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  label: string;
}

export interface Scene {
  sim: Sim;
  /** 0..1 spectrum bands, log-spaced. */
  bands: Float32Array;
  draft: Draft | null;
  /** Seconds, for sway and twinkle. */
  time: number;
}

interface Ring {
  x: number;
  y: number;
  age: number;
  dropper: number;
  power: number;
}

const RINGS = 24;
const STARS = Array.from({ length: 36 }, (_, i) => ({
  x: ((i * 0.618034) % 1) * 0.96 + 0.02,
  y: ((i * 0.381966 * 3.7) % 1) * 0.5,
  p: i * 1.7,
}));

export class View {
  private glow = new Map<number, number>();
  private pulse = [0, 0, 0];
  private rings: Ring[] = Array.from({ length: RINGS }, () => ({ x: 0, y: 0, age: 9, dropper: 0, power: 0 }));
  private ringAt = 0;

  private fit: Fit;

  constructor(fit: Fit) {
    this.fit = fit;
  }

  /** A ball struck a ledge: it glows and shivers, a ring spreads. */
  hit(ledge: number, x: number, y: number, vel: number, dropper: number): void {
    this.glow.set(ledge, Math.min(1.4, (this.glow.get(ledge) ?? 0) + 0.5 + vel));
    this.ringAt = (this.ringAt + 1) % RINGS;
    Object.assign(this.rings[this.ringAt]!, { x, y, age: 0, dropper, power: 0.4 + vel * 0.6 });
  }

  /** A dropper released a ball. */
  release(dropper: number): void {
    this.pulse[dropper] = 1;
  }

  reset(): void {
    this.glow.clear();
    this.pulse.fill(0);
    for (const r of this.rings) r.age = 9;
  }

  draw(dt: number, s: Scene): void {
    const { ctx, w, h } = this.fit;
    if (w === 0) return;
    this.background(ctx, w, h, s);
    this.grass(ctx, w, h, s);
    for (const l of s.sim.ledges) this.ledge(ctx, w, l, s.time, dt);
    for (const id of this.glow.keys()) if (!s.sim.ledges.some((l) => l.id === id)) this.glow.delete(id);
    if (s.draft) this.drawDraft(ctx, w, s.draft);
    this.droppers(ctx, w, dt);
    this.ringsAndBalls(ctx, w, s, dt);
  }

  private background(ctx: CanvasRenderingContext2D, w: number, h: number, s: Scene): void {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, PALETTE.skyTop);
    g.addColorStop(0.55, PALETTE.skyMid);
    g.addColorStop(1, PALETTE.skyLow);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    for (const st of STARS) {
      const a = 0.2 + 0.25 * (0.5 + 0.5 * Math.sin(s.time * 0.8 + st.p));
      ctx.fillStyle = `rgba(${PALETTE.star},${a})`;
      ctx.fillRect(st.x * w, st.y * h, 1.6, 1.6);
    }
  }

  private grass(ctx: CanvasRenderingContext2D, w: number, h: number, s: Scene): void {
    const n = s.bands.length;
    const step = w / n;
    ctx.lineCap = 'round';
    ctx.lineWidth = Math.max(2, step * 0.45);
    for (let i = 0; i < n; i++) {
      const x = (i + 0.5) * step;
      const sway = Math.sin(s.time * 0.9 + i * 0.7) * (0.02 + s.bands[i]! * 0.04) * h;
      const top = h * (0.07 + 0.04 * Math.sin(i * 1.3) ** 2 + s.bands[i]! * 0.3);
      ctx.strokeStyle = `rgba(${PALETTE.grass},${0.1 + s.bands[i]! * 0.35})`;
      ctx.beginPath();
      ctx.moveTo(x, h + 4);
      ctx.quadraticCurveTo(x + sway * 0.3, h - top * 0.55, x + sway, h - top);
      ctx.stroke();
    }
  }

  private ledge(ctx: CanvasRenderingContext2D, w: number, l: Ledge, time: number, dt: number): void {
    const g = Math.max(0, (this.glow.get(l.id) ?? 0) - dt * 2.2);
    this.glow.set(l.id, g);
    const x1 = l.x1 * w;
    const y1 = l.y1 * w;
    const x2 = l.x2 * w;
    const y2 = l.y2 * w;
    const nx = -(y2 - y1) / Math.hypot(x2 - x1, y2 - y1);
    const ny = (x2 - x1) / Math.hypot(x2 - x1, y2 - y1);
    const shiver = Math.sin(time * 52 + l.id) * g * g * 5;
    const cx = (x1 + x2) / 2 + nx * shiver;
    const cy = (y1 + y2) / 2 + ny * shiver;
    if (g > 0.02) {
      ctx.strokeStyle = `rgba(255,210,122,${Math.min(0.5, g * 0.4)})`;
      ctx.lineWidth = 12 + g * 6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.quadraticCurveTo(cx, cy, x2, y2);
      ctx.stroke();
    }
    ctx.strokeStyle = g > 0.05 ? PALETTE.ledgeHot : PALETTE.ledge;
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.quadraticCurveTo(cx, cy, x2, y2);
    ctx.stroke();
    ctx.fillStyle = PALETTE.ledge;
    for (const [x, y] of [[x1, y1], [x2, y2]] as const) {
      ctx.beginPath();
      ctx.arc(x, y, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  private drawDraft(ctx: CanvasRenderingContext2D, w: number, d: Draft): void {
    ctx.strokeStyle = 'rgba(207,228,189,0.55)';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.setLineDash([2, 9]);
    ctx.beginPath();
    ctx.moveTo(d.x1 * w, d.y1 * w);
    ctx.lineTo(d.x2 * w, d.y2 * w);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = PALETTE.ink;
    ctx.font = "600 13px ui-rounded, 'Avenir Next', system-ui, sans-serif";
    ctx.textAlign = 'center';
    const ty = Math.min(d.y1, d.y2) * w - 14;
    ctx.fillText(d.label, ((d.x1 + d.x2) / 2) * w, Math.max(14, ty));
  }

  private droppers(ctx: CanvasRenderingContext2D, w: number, dt: number): void {
    for (let i = 0; i < 3; i++) {
      const p = this.pulse[i]!;
      this.pulse[i] = Math.max(0, p - dt * 3);
      const x = DROPPER_X[i]! * w;
      const y = DROPPER_Y * w;
      const d = DROPPERS[i]!;
      ctx.strokeStyle = 'rgba(207,228,189,0.28)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, y - 8);
      ctx.stroke();
      ctx.fillStyle = `rgba(${d.glow},${0.12 + p * 0.3})`;
      ctx.beginPath();
      ctx.arc(x, y, 13 + p * 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = d.color;
      ctx.beginPath();
      ctx.arc(x, y, 6.5 + p * 1.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  private ringsAndBalls(ctx: CanvasRenderingContext2D, w: number, s: Scene, dt: number): void {
    for (const r of this.rings) {
      r.age += dt;
      if (r.age > 0.8) continue;
      const k = r.age / 0.8;
      ctx.strokeStyle = `rgba(${DROPPERS[r.dropper]!.glow},${(1 - k) * 0.55 * r.power})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(r.x * w, r.y * w, (0.02 + k * 0.07) * w * 0.6, 0, Math.PI * 2);
      ctx.stroke();
    }
    const rr = BALL_R * w;
    for (const b of s.sim.balls) {
      if (!b.live) continue;
      const d = DROPPERS[b.dropper]!;
      const x = b.x * w;
      const y = b.y * w;
      ctx.fillStyle = `rgba(${d.glow},0.22)`;
      ctx.beginPath();
      ctx.arc(x, y, rr * 1.9, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = d.color;
      ctx.beginPath();
      ctx.arc(x, y, rr, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.55)';
      ctx.beginPath();
      ctx.arc(x - rr * 0.3, y - rr * 0.35, rr * 0.28, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}
