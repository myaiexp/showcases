// The five creatures, seen from above: simple shapes that wiggle with time and glow when they sound
import type { Kind } from './data.ts';

const TAU = Math.PI * 2;

export interface Pose {
  x: number;
  y: number;
  /** Body length unit in pixels. */
  s: number;
  /** Direction of travel, radians. */
  heading: number;
  t: number;
  /** 0..1: brightens as a note sounds. */
  glow: number;
  /** The note's colour while it glows. */
  noteHue: number;
  hue: number;
}

function ellipse(ctx: CanvasRenderingContext2D, x: number, y: number, rx: number, ry: number, rot = 0): void {
  ctx.beginPath();
  ctx.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot, 0, TAU);
  ctx.fill();
}

function halo(ctx: CanvasRenderingContext2D, p: Pose): void {
  if (p.glow < 0.02) return;
  const r = p.s * (1.8 + 1.2 * (1 - p.glow));
  const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, r);
  g.addColorStop(0, `hsla(${p.noteHue} 80% 70% / ${0.5 * p.glow})`);
  g.addColorStop(1, `hsla(${p.noteHue} 80% 70% / 0)`);
  ctx.fillStyle = g;
  ctx.fillRect(p.x - r, p.y - r, r * 2, r * 2);
}

const body = (p: Pose, base = 42): string => `hsl(${p.hue} 45% ${base + p.glow * 14}%)`;

function turtle(ctx: CanvasRenderingContext2D, p: Pose): void {
  const { x, y, s } = p;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(p.heading);
  ctx.fillStyle = `hsl(${p.hue} 30% 30%)`;
  for (const [fx, fy, a] of [[0.5, -0.75, -0.5], [0.5, 0.75, 0.5], [-0.55, -0.7, -1.1], [-0.55, 0.7, 1.1]] as const) {
    const flap = Math.sin(p.t * 1.1 + fx * 3 + fy) * 0.25;
    ellipse(ctx, fx * s, fy * s, s * 0.55, s * 0.2, a + flap * Math.sign(fy));
  }
  ellipse(ctx, s * 1.15, 0, s * 0.32, s * 0.27);
  ctx.fillStyle = body(p, 34);
  ellipse(ctx, 0, 0, s * 0.95, s * 0.78);
  ctx.fillStyle = `hsla(${p.hue} 40% 55% / 0.35)`;
  ellipse(ctx, 0, 0, s * 0.55, s * 0.42);
  ctx.strokeStyle = `hsla(${p.hue} 30% 22% / 0.6)`;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(-s * 0.9, 0);
  ctx.lineTo(s * 0.9, 0);
  ctx.moveTo(0, -s * 0.7);
  ctx.lineTo(0, s * 0.7);
  ctx.stroke();
  ctx.restore();
}

function koi(ctx: CanvasRenderingContext2D, p: Pose): void {
  const { x, y, s } = p;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(p.heading);
  const seg = (k: number): [number, number, number] => [-k * s * 0.55, Math.sin(p.t * 2.6 - k * 0.7) * s * 0.07 * k, s * (0.55 - k * 0.07)];
  for (let k = 5; k >= 0; k--) {
    const [px, py, r] = seg(k);
    ctx.fillStyle = k === 2 || k === 4 ? `hsl(${p.hue + 20} 15% 92%)` : body(p, 52);
    ellipse(ctx, px, py, r * 1.1, r * 0.8);
  }
  const [tx, ty] = seg(5);
  ctx.fillStyle = `hsla(${p.hue} 60% 62% / 0.7)`;
  ctx.beginPath();
  ctx.moveTo(tx, ty);
  ctx.lineTo(tx - s * 0.7, ty - s * 0.45 + Math.sin(p.t * 2.6 - 4) * s * 0.2);
  ctx.lineTo(tx - s * 0.7, ty + s * 0.45 + Math.sin(p.t * 2.6 - 4) * s * 0.2);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function jelly(ctx: CanvasRenderingContext2D, p: Pose): void {
  const { x, y, s } = p;
  const pulse = 1 + 0.09 * Math.sin(p.t * 1.7);
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = `hsla(${p.hue} 60% 75% / 0.35)`;
  ctx.lineWidth = 1.4;
  for (let k = 0; k < 7; k++) {
    const a = (k / 7) * TAU + p.t * 0.12;
    ctx.beginPath();
    for (let j = 0; j <= 6; j++) {
      const r = s * (0.5 + j * 0.28);
      const w = Math.sin(p.t * 1.4 - j * 0.9 + k) * s * 0.08 * j;
      ctx.lineTo(Math.cos(a) * r - Math.sin(a) * w, Math.sin(a) * r + Math.cos(a) * w);
    }
    ctx.stroke();
  }
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, s * pulse);
  g.addColorStop(0, `hsla(${p.hue} 70% ${70 + p.glow * 15}% / 0.55)`);
  g.addColorStop(1, `hsla(${p.hue} 70% 55% / 0.18)`);
  ctx.fillStyle = g;
  ellipse(ctx, 0, 0, s * pulse, s * pulse);
  ctx.strokeStyle = `hsla(${p.hue} 80% 85% / 0.5)`;
  ctx.beginPath();
  ctx.arc(0, 0, s * pulse, 0, TAU);
  ctx.stroke();
  ctx.restore();
}

function star(ctx: CanvasRenderingContext2D, p: Pose): void {
  const { x, y, s } = p;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(p.heading * 0.3 + Math.sin(p.t * 0.2) * 0.4);
  ctx.fillStyle = body(p, 46);
  ctx.beginPath();
  for (let k = 0; k < 10; k++) {
    const r = k % 2 === 0 ? s * (1.05 + 0.04 * Math.sin(p.t * 0.9 + k)) : s * 0.42;
    const a = (k / 10) * TAU;
    ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = `hsla(${p.hue + 30} 70% 75% / 0.55)`;
  for (let k = 0; k < 5; k++) {
    const a = (k / 5) * TAU;
    ellipse(ctx, Math.cos(a) * s * 0.55, Math.sin(a) * s * 0.55, s * 0.08, s * 0.08);
  }
  ctx.restore();
}

function minnows(ctx: CanvasRenderingContext2D, p: Pose): void {
  const { x, y, s } = p;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(p.heading);
  for (let k = 0; k < 4; k++) {
    const ox = Math.cos(k * 2.1 + p.t * 0.5) * s * 0.7 - s * 0.3 * (k % 2);
    const oy = Math.sin(k * 1.7 + p.t * 0.6) * s * 0.7;
    const w = Math.sin(p.t * 7 + k * 2) * 0.3;
    ctx.save();
    ctx.translate(ox, oy);
    ctx.rotate(w);
    ctx.fillStyle = `hsl(${p.hue} 55% ${62 + p.glow * 15}%)`;
    ellipse(ctx, 0, 0, s * 0.34, s * 0.12);
    ctx.fillStyle = `hsla(${p.hue} 60% 70% / 0.6)`;
    ctx.beginPath();
    ctx.moveTo(-s * 0.3, 0);
    ctx.lineTo(-s * 0.55, -s * 0.12);
    ctx.lineTo(-s * 0.55, s * 0.12);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

const DRAW: Record<Kind, (ctx: CanvasRenderingContext2D, p: Pose) => void> = { turtle, koi, jelly, star, minnows };

/** Soft shadow on the floor, glow halo, then the body. */
export function drawCritter(ctx: CanvasRenderingContext2D, kind: Kind, p: Pose): void {
  ctx.fillStyle = 'rgba(0, 12, 20, 0.22)';
  ellipse(ctx, p.x + p.s * 0.25, p.y + p.s * 0.35, p.s * 1.1, p.s * 0.75);
  halo(ctx, p);
  DRAW[kind](ctx, p);
}
