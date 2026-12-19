// Canvas painting: the pressed record bitmap (made once per press), the per-frame deck, arm and glow
import type { Ring } from './press.ts';
import type { TrackPlan } from './deck.ts';
import { drawLabel, type LabelInfo } from './labelart.ts';

export const INK = 'rgba(238,230,212,0.8)';
const TAU = Math.PI * 2;
type Ctx = CanvasRenderingContext2D;
const setSpacing = (g: Ctx, px: number): void => {
  if ('letterSpacing' in g) (g as Ctx & { letterSpacing: string }).letterSpacing = `${px}px`;
};

/** The vinyl: black disc, concentric sheen painted once, and every ring's words along its arc. */
export function bakeRecord(tracks: TrackPlan[], R: number, labelR: number, font: string, ls: number, dpr: number): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = c.height = Math.max(1, Math.ceil(2 * R * dpr));
  const g = c.getContext('2d')!;
  g.scale(dpr, dpr);
  g.translate(R, R);
  const base = g.createRadialGradient(0, 0, labelR, 0, 0, R);
  base.addColorStop(0, '#17171a');
  base.addColorStop(1, '#0b0b0d');
  g.fillStyle = base;
  g.beginPath();
  g.arc(0, 0, R, 0, TAU);
  g.fill();
  g.lineWidth = 0.6;
  for (let r = labelR + 2, i = 0; r < R - 1; r += 2.1, i++) {
    g.strokeStyle = `rgba(255,255,255,${0.014 + 0.016 * Math.abs(Math.sin(i * 1.7))})`;
    g.beginPath();
    g.arc(0, 0, r, 0, TAU);
    g.stroke();
  }
  g.strokeStyle = 'rgba(255,255,255,0.16)';
  g.lineWidth = 1;
  g.beginPath();
  g.arc(0, 0, R - 0.5, 0, TAU);
  g.stroke();
  // Ink: the same font string Pretext prepared with, and the same letter spacing.
  g.font = font;
  setSpacing(g, ls);
  g.textBaseline = 'middle';
  g.fillStyle = INK;
  for (const t of tracks) for (const ring of t.rings) inkRing(g, ring);
  return c;
}

/** Each word sits at its arc's centre, rotated to the tangent there, glyph tops outward. */
function inkRing(g: Ctx, ring: Ring): void {
  for (const w of ring.words) {
    const a = w.angle + w.span / 2;
    g.save();
    g.translate(Math.cos(a) * ring.radius, Math.sin(a) * ring.radius);
    g.rotate(a + Math.PI / 2);
    g.fillText(w.text, -w.w / 2, 0);
    g.restore();
  }
}

export type Scene = {
  w: number;
  h: number;
  dpr: number;
  cx: number;
  cy: number;
  R: number;
  labelR: number;
  bitmap: HTMLCanvasElement;
  rot: number;
  stylusAngle: number;
  stylusR: number;
  ringR: number;
  ringPitch: number;
  pivot: [number, number];
  label: LabelInfo;
  tint: string;
  on: boolean;
};

/** Everything drawn per frame: the rotated bitmap, then glow, sheen, label and tonearm on top. */
export function drawFrame(g: Ctx, s: Scene): void {
  g.setTransform(s.dpr, 0, 0, s.dpr, 0, 0);
  const bg = g.createLinearGradient(0, 0, 0, s.h);
  bg.addColorStop(0, '#26221f');
  bg.addColorStop(1, '#171413');
  g.fillStyle = bg;
  g.fillRect(0, 0, s.w, s.h);
  g.save();
  g.translate(s.cx, s.cy);
  g.shadowColor = 'rgba(0,0,0,0.6)';
  g.shadowBlur = 22;
  g.shadowOffsetY = 8;
  g.fillStyle = '#000';
  g.beginPath();
  g.arc(0, 0, s.R, 0, TAU);
  g.fill();
  g.shadowColor = 'transparent';
  g.rotate(s.rot);
  g.drawImage(s.bitmap, -s.R, -s.R, 2 * s.R, 2 * s.R);
  g.restore();
  g.save();
  g.translate(s.cx, s.cy);
  sheen(g, s);
  glowBand(g, s);
  g.restore();
  drawLabel(g, s.cx, s.cy, s.labelR, s.label, s.tint);
  arm(g, s);
}

/** Two soft light wedges across the vinyl, fixed to the screen so they do not turn with it. */
function sheen(g: Ctx, s: Scene): void {
  if (!('createConicGradient' in g)) return;
  const cg = g.createConicGradient(-0.9, 0, 0);
  for (const [at, a] of [[0, 0], [0.06, 0.07], [0.12, 0], [0.5, 0], [0.56, 0.06], [0.62, 0], [1, 0]] as const) cg.addColorStop(at, `rgba(255,255,255,${a})`);
  g.fillStyle = cg;
  g.beginPath();
  g.arc(0, 0, s.R, 0, TAU);
  g.arc(0, 0, s.labelR, 0, TAU, true);
  g.fill();
}

/** The ring under the stylus, lit additively along the stretch about to be read, plus a pool of light at the tip. */
function glowBand(g: Ctx, s: Scene): void {
  g.globalCompositeOperation = 'lighter';
  const steps = 16;
  const sweep = 1.5;
  g.lineWidth = s.ringPitch * 0.95;
  g.lineCap = 'butt';
  for (let i = 0; i < steps; i++) {
    const a0 = s.stylusAngle - sweep + (sweep * i) / steps;
    const a1 = s.stylusAngle - sweep + (sweep * (i + 1)) / steps + 0.01;
    g.strokeStyle = `rgba(255,170,70,${(0.03 + 0.3 * ((i + 1) / steps) ** 2).toFixed(3)})`;
    g.beginPath();
    g.arc(0, 0, s.ringR, a0, a1);
    g.stroke();
  }
  const x = Math.cos(s.stylusAngle) * s.stylusR;
  const y = Math.sin(s.stylusAngle) * s.stylusR;
  const rg = g.createRadialGradient(x, y, 0, x, y, s.ringPitch * 2.4);
  rg.addColorStop(0, 'rgba(255,190,100,0.55)');
  rg.addColorStop(1, 'rgba(255,190,100,0)');
  g.fillStyle = rg;
  g.beginPath();
  g.arc(x, y, s.ringPitch * 2.4, 0, TAU);
  g.fill();
  g.globalCompositeOperation = 'source-over';
}

/** A straight tonearm from its pivot to the stylus, with counterweight, headshell and a soft shadow. */
function arm(g: Ctx, s: Scene): void {
  const tx = s.cx + Math.cos(s.stylusAngle) * s.stylusR;
  const ty = s.cy + Math.sin(s.stylusAngle) * s.stylusR;
  const [px, py] = s.pivot;
  const len = Math.hypot(tx - px, ty - py) || 1;
  const dx = (tx - px) / len;
  const dy = (ty - py) / len;
  const pass = (ox: number, oy: number, shadow: boolean): void => {
    g.lineCap = 'round';
    g.strokeStyle = shadow ? 'rgba(0,0,0,0.32)' : '#c9ccd2';
    g.lineWidth = shadow ? 5 : 3.2;
    g.beginPath();
    g.moveTo(px - dx * 20 + ox, py - dy * 20 + oy);
    g.lineTo(tx - dx * 12 + ox, ty - dy * 12 + oy);
    g.stroke();
    g.strokeStyle = shadow ? 'rgba(0,0,0,0.32)' : '#8e9199';
    g.lineWidth = shadow ? 8 : 7;
    g.beginPath();
    g.moveTo(tx - dx * 14 + ox, ty - dy * 14 + oy);
    g.lineTo(tx + ox, ty + oy);
    g.stroke();
  };
  pass(3, 5, true);
  pass(0, 0, false);
  g.fillStyle = '#5b5e66';
  g.beginPath();
  g.arc(px - dx * 20, py - dy * 20, 5, 0, TAU);
  g.fill();
  g.fillStyle = '#3a3c42';
  g.beginPath();
  g.arc(px, py, 10, 0, TAU);
  g.fill();
  g.fillStyle = '#c9ccd2';
  g.beginPath();
  g.arc(px, py, 4, 0, TAU);
  g.fill();
  g.fillStyle = '#ffbe6e';
  g.beginPath();
  g.arc(tx, ty, 1.8, 0, TAU);
  g.fill();
}
