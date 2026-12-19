// Drawing: dark surround, mirrored glass in a round view, raw-chamber inset
import { Color, type CanvasForm, type Group } from 'pts';
import type { Chamber, Cut, Piece } from './chamber.ts';
import { mirrorGroup, R, shrink, type Wedge } from './kaleido-model.ts';

const hex = (l: number, c: number, h: number, a: number): string => {
  const base = Color.oklch(l, c, h).toMode('rgb', true).hex;
  return base + Math.round(a * 255).toString(16).padStart(2, '0');
};

/** Seven jewel hues, each in a deeper and a lighter cut: tone / 2 picks the hue. */
const HUES = [22, 62, 148, 192, 252, 304, 350];
interface Glass {
  fill: string;
  core: string;
  edge: string;
}
export const GLASS: Glass[] = HUES.flatMap((h) =>
  [0.6, 0.74].map((l) => ({
    fill: hex(l, 0.19, h, 0.5),
    core: hex(l + 0.12, 0.15, h, 0.42),
    edge: hex(0.93, 0.05, h, 0.5),
  })),
);

export interface Layout {
  W: number;
  H: number;
  cx: number;
  cy: number;
  /** The view's radius in pixels, and pixels per model unit. */
  V: number;
  s: number;
  /** The raw-chamber inset, or null when there is no room for it. */
  inset: { x: number; y: number; r: number } | null;
  /** True when the controls sit in a bar under the view (its height is already taken off the view). */
  tall: boolean;
}

/** The control bar's height plus its gap when tall: two rows of buttons under 520px wide, one above. */
const barReserve = (W: number): number => (W < 520 ? 108 : 62);

/** `bar`: the full view, whose overlay bar covers the bottom of a tall layout. */
export function layoutFor(W: number, H: number, bar = false): Layout {
  // Wide spaces keep the controls in a column beside the circle; judge that on the full-height circle.
  const full = (Math.min(W, H) / 2) * 0.955;
  const tall = (W - 2 * full) / 2 < 236; // the column is 212px wide plus its 16px margin
  const room = bar && tall ? H - barReserve(W) : H;
  const V = (Math.min(W, room) / 2) * 0.955;
  const cx = W / 2;
  const cy = room / 2;
  let inset: Layout['inset'] = null;
  const side = (W - 2 * V) / 2;
  if (side >= 78) {
    const r = Math.min(62, side / 2 - 8);
    // under a tall layout's bar the bottom corner is taken, so the inset goes to the top right
    inset = bar && tall ? { x: W - side / 2, y: r + 14, r } : { x: side / 2, y: H - r - 14, r };
  } else {
    // otherwise the corner outside the circle, as large as clears the rim
    for (let r = 40; r >= 22; r -= 2) {
      const x = W - r - 6;
      const y = r + 6;
      if (Math.hypot(x - cx, y - cy) - r > V + 3) {
        inset = { x, y, r };
        break;
      }
    }
  }
  return { W, H, cx, cy, V, s: V / R, inset, tall };
}

/** One piece's 2m images, built once and drawn many times. */
export interface Images {
  tone: number;
  body: Group[];
  core: Group[];
}

/**
 * Path.intersect and the 2m clones per piece are the costly part of a frame, so they run at about
 * 30 Hz (or at once when the mirrors change or new glass is poured) and the frames between redraw
 * the cached images. The glass moves a pixel or two between rebuilds, so it still looks continuous.
 */
export class MirrorCache {
  private at = -1e9;
  private wedge: Wedge | null = null;
  private pieces: Piece[] | null = null;
  private imgs: Images[] = [];

  get(chamber: Chamber, w: Wedge): Images[] {
    if (w !== this.wedge || chamber.pieces !== this.pieces || Math.abs(chamber.age - this.at) >= 33) {
      this.wedge = w;
      this.pieces = chamber.pieces;
      this.at = chamber.age;
      this.imgs = chamber.cuts(w).map((c) => ({ tone: c.tone, body: mirrorGroup(w, c.ring), core: mirrorGroup(w, shrink(c.ring, 0.55)) }));
    }
    return this.imgs;
  }
}

function disc(ctx: CanvasRenderingContext2D, r: number): void {
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
}

/** The surround: near-black with a faint violet bloom behind the view. */
function surround(ctx: CanvasRenderingContext2D, L: Layout): void {
  const g = ctx.createRadialGradient(L.cx, L.cy, L.V * 0.6, L.cx, L.cy, Math.hypot(L.W, L.H) * 0.55);
  g.addColorStop(0, '#1a1228');
  g.addColorStop(0.5, '#0b0814');
  g.addColorStop(1, '#050409');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, L.W, L.H);
}

function glass(form: CanvasForm, groups: Group[], tone: number, line: number): void {
  const g = GLASS[tone % GLASS.length]!;
  for (const img of groups) form.fill(g.fill).stroke(g.edge, line).polygon(img);
}

function mirrored(form: CanvasForm, imgs: Images[], line: number): void {
  // two passes so every core sits over every body, and overlaps brighten under 'screen'
  for (const i of imgs) glass(form, i.body, i.tone, line);
  for (const i of imgs) {
    const g = GLASS[i.tone % GLASS.length]!;
    form.fillOnly(g.core);
    for (const img of i.core) form.polygon(img);
  }
}

export function drawView(form: CanvasForm, L: Layout, w: Wedge, imgs: Images[], fade: number): void {
  const ctx = form.ctx as CanvasRenderingContext2D;
  surround(ctx, L);
  ctx.save();
  ctx.translate(L.cx, L.cy);
  // the glass area: a deep violet well that the pieces light up
  disc(ctx, L.V);
  const well = ctx.createRadialGradient(0, 0, 0, 0, 0, L.V);
  well.addColorStop(0, '#150e22');
  well.addColorStop(1, '#07050d');
  ctx.fillStyle = well;
  ctx.fill();
  ctx.save();
  disc(ctx, L.V);
  ctx.clip();
  ctx.scale(L.s, L.s);
  ctx.globalAlpha = fade;
  form.composite('screen');
  mirrored(form, imgs, 1.1 / L.s);
  form.composite();
  ctx.globalAlpha = 1;
  // faint seams where the mirrors meet
  ctx.strokeStyle = 'rgba(255,255,255,0.07)';
  ctx.lineWidth = 1 / L.s;
  ctx.beginPath();
  for (let k = 0; k < w.m * 2; k++) {
    const a = w.a0 + k * w.theta;
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(a) * R, Math.sin(a) * R);
  }
  ctx.stroke();
  ctx.restore();
  // a glass-dome vignette, then the brass rim
  const v = ctx.createRadialGradient(0, 0, L.V * 0.55, 0, 0, L.V);
  v.addColorStop(0, 'rgba(0,0,0,0)');
  v.addColorStop(1, 'rgba(4,2,10,0.62)');
  disc(ctx, L.V);
  ctx.fillStyle = v;
  ctx.fill();
  const rim = ctx.createLinearGradient(-L.V, -L.V, L.V, L.V);
  rim.addColorStop(0, '#f0d9a6');
  rim.addColorStop(0.45, '#7d6338');
  rim.addColorStop(1, '#d9b877');
  disc(ctx, L.V);
  ctx.strokeStyle = rim;
  ctx.lineWidth = Math.max(2, L.V * 0.016);
  ctx.stroke();
  disc(ctx, L.V + Math.max(3, L.V * 0.026));
  ctx.strokeStyle = 'rgba(240,217,166,0.16)';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.restore();
}

/** The chamber as it really is, with the wedge the mirrors see marked on it. */
export function drawInset(form: CanvasForm, L: Layout, w: Wedge, pieces: Cut[]): void {
  const ins = L.inset;
  if (!ins) return;
  const ctx = form.ctx as CanvasRenderingContext2D;
  const k = ins.r / R;
  ctx.save();
  ctx.translate(ins.x, ins.y);
  disc(ctx, ins.r);
  ctx.fillStyle = '#0a0713';
  ctx.fill();
  ctx.save();
  disc(ctx, ins.r);
  ctx.clip();
  ctx.scale(k, k);
  form.composite('screen');
  for (const p of pieces) glass(form, [p.ring], p.tone, 0.8 / k);
  form.composite();
  ctx.beginPath();
  ctx.moveTo(0, 0);
  for (const p of w.outline) ctx.lineTo(p.x, p.y);
  ctx.closePath();
  ctx.fillStyle = 'rgba(255,255,255,0.1)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(240,217,166,0.55)';
  ctx.lineWidth = 1 / k;
  ctx.stroke();
  ctx.restore();
  disc(ctx, ins.r);
  ctx.strokeStyle = 'rgba(240,217,166,0.5)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.restore();
}
