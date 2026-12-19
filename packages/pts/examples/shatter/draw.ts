// Drawing: the room, the view through the glass, standing and falling shards
import { Color, type CanvasForm, type Particle, Pt } from 'pts';
import type { Loose, Pane, Shard } from './pane.ts';

const hex = (l: number, c: number, h: number): string => Color.oklch(l, c, h).toMode('rgb', true).hex;

const PAINT = {
  wall: hex(0.2, 0.02, 270),
  glow: hex(0.34, 0.05, 40),
  skyTop: hex(0.42, 0.1, 280),
  skyMid: hex(0.7, 0.13, 25),
  skyLow: hex(0.88, 0.1, 80),
  sun: hex(0.97, 0.05, 90),
  far: hex(0.4, 0.06, 300),
  near: hex(0.27, 0.05, 290),
  frame: hex(0.9, 0.025, 85),
  frameDark: hex(0.62, 0.04, 70),
  floor: hex(0.14, 0.015, 270),
};
// eight glass tints so neighbouring shards differ a little, as real panes do at a break
const TINTS = Array.from({ length: 8 }, (_, i) => `rgba(150,214,230,${(0.09 + i * 0.009).toFixed(3)})`);
const CRACK = 'rgba(236,249,255,0.62)';
const LIGHT = new Pt(-0.55, -0.83);

const tintOf = (s: Shard): string => TINTS[((s.c.x * 13 + s.c.y * 7) | 0) & 7]!;

function sky(form: CanvasForm, pane: Pane, t: number): void {
  const { x, y, w, h } = pane.layout;
  const ctx = form.ctx;
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, PAINT.skyTop);
  g.addColorStop(0.55, PAINT.skyMid);
  g.addColorStop(1, PAINT.skyLow);
  form.fillOnly(g).rect([[x, y], [x + w, y + h]]);
  form.fillOnly(PAINT.sun).point(new Pt(x + w * 0.66, y + h * 0.6), w * 0.13, 'circle');
  // clouds slide across on the clock, wrapping past the edges
  for (let i = 0; i < 3; i++) {
    const span = w + w * 0.8;
    const cx = x - w * 0.4 + ((t / 1000) * (4 + i * 3) + i * span * 0.37) % span;
    const cy = y + h * (0.16 + i * 0.13);
    for (let k = 0; k < 3; k++) form.fillOnly('rgba(255,236,226,0.34)').point(new Pt(cx + k * w * 0.07, cy - (k % 2) * 4), w * (0.07 - k * 0.012), 'circle');
  }
  for (const [lift, amp, col, ph] of [[0.74, 0.04, PAINT.far, 0], [0.84, 0.05, PAINT.near, 2]] as const) {
    const ridge = [new Pt(x, y + h)];
    for (let i = 0; i <= 10; i++) ridge.push(new Pt(x + (w * i) / 10, y + h * (lift + amp * Math.sin(i * 0.9 + ph))));
    ridge.push(new Pt(x + w, y + h));
    form.fillOnly(col).polygon(ridge);
  }
}

function frame(form: CanvasForm, pane: Pane): void {
  const { x, y, w, h, frame: f } = pane.layout;
  const ctx = form.ctx;
  form.fillOnly('rgba(0,0,0,0.38)').rect([[x - f + 7, y - f + 9], [x + w + f + 7, y + h + f + 9]]);
  ctx.beginPath();
  ctx.rect(x - f, y - f, w + 2 * f, h + 2 * f);
  ctx.rect(x, y, w, h);
  ctx.fillStyle = PAINT.frame;
  ctx.fill('evenodd');
  form.strokeOnly(PAINT.frameDark, 2).rect([[x, y], [x + w, y + h]]);
  form.strokeOnly('rgba(255,255,255,0.5)', 1).rect([[x - f, y - f], [x + w + f, y + h + f]]);
  // the sill sticks out below the frame
  form.fillOnly(PAINT.frame).rect([[x - f * 1.6, y + h + f * 0.9], [x + w + f * 1.6, y + h + f * 1.8]]);
  form.fillOnly(PAINT.frameDark).rect([[x - f * 1.6, y + h + f * 1.7], [x + w + f * 1.6, y + h + f * 1.8]]);
}

function standing(form: CanvasForm, shards: Shard[], alpha = 1): void {
  form.ctx.globalAlpha = alpha;
  for (const s of shards) form.fill(tintOf(s)).stroke(CRACK, 0.9).polygon(s.pts);
  form.fillOnly('rgba(255,255,255,0.15)');
  for (const s of shards) for (const ring of s.sheen ?? []) form.polygon(ring);
  form.ctx.globalAlpha = 1;
}

function falling(form: CanvasForm, l: Loose): void {
  const ps = l.body as unknown as Particle[];
  const c = new Pt(0, 0);
  for (const p of ps) c.add(p);
  c.divide(ps.length);
  const turn = Math.atan2(ps[0]!.y - c.y, ps[0]!.x - c.x) - l.angle0;
  // the face flashes as it turns to the light
  const flash = Math.pow(Math.max(0, Math.sin(turn * 2)), 4);
  form.ctx.globalAlpha = Math.max(0, l.life);
  form.fill(`rgba(160,220,236,${(0.16 + flash * 0.3).toFixed(3)})`).stroke('rgba(220,242,252,0.4)', 1).polygon(ps);
  for (let i = 0; i < ps.length; i++) {
    const a = ps[i]!;
    const b = ps[(i + 1) % ps.length]!;
    const ex = b.x - a.x;
    const ey = b.y - a.y;
    const len = Math.hypot(ex, ey) || 1;
    // the outward normal: whichever side of the edge points away from the centre
    let nx = ey / len;
    let ny = -ex / len;
    if (((a.x + b.x) / 2 - c.x) * nx + ((a.y + b.y) / 2 - c.y) * ny < 0) {
      nx = -nx;
      ny = -ny;
    }
    const s = nx * LIGHT.x + ny * LIGHT.y;
    if (s > 0.35) form.strokeOnly(`rgba(255,255,255,${Math.min(1, s * s * s * 1.3).toFixed(2)})`, 1.8).line([a, b]);
  }
  form.ctx.globalAlpha = 1;
}

/** One frame of the whole scene. `flash` is the last strike: a short bloom where it landed. */
export function drawScene(form: CanvasForm, pane: Pane, t: number, flash: { at: Pt; age: number } | null): void {
  const { W, H, x, y, w, h, floor } = pane.layout;
  const ctx = form.ctx;
  form.fillOnly(PAINT.wall).rect([[0, 0], [W, H]]);
  const glow = ctx.createRadialGradient(W / 2, y + h / 2, h * 0.1, W / 2, y + h / 2, Math.max(W, H) * 0.75);
  glow.addColorStop(0, PAINT.glow + '55');
  glow.addColorStop(1, PAINT.glow + '00');
  form.fillOnly(glow).rect([[0, 0], [W, H]]);
  form.fillOnly(PAINT.floor).rect([[0, floor], [W, H]]);
  form.fillOnly('rgba(255,255,255,0.07)').rect([[0, floor], [W, floor + 1.5]]);

  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  sky(form, pane, t);
  const rise = Math.pow(1 - pane.slide, 3) * (h + 30);
  ctx.translate(0, -rise);
  standing(form, pane.shards);
  form.strokeOnly(CRACK, 0.9);
  for (const piece of pane.cracking) form.polygon(piece);
  ctx.translate(0, rise);
  if (flash && flash.age < 320) {
    const k = flash.age / 320;
    form.fillOnly(`rgba(255,255,255,${(0.55 * (1 - k)).toFixed(2)})`).point(flash.at, 6 + k * pane.layout.u * 0.2, 'circle');
  }
  ctx.restore();
  frame(form, pane);

  if (pane.exit) {
    const k = pane.exit.t / 1000;
    ctx.save();
    ctx.translate(0, k * k * H * 3);
    standing(form, pane.exit.shards, Math.max(0, 1 - pane.exit.t / 760));
    ctx.restore();
  }
  for (const l of pane.loose) falling(form, l);
}
