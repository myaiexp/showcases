// The night sky: stars, aurora curtains raised by the spectrum, ridge line and note guides
import { CURTAINS } from './data.ts';
import type { Guide } from './pitch.ts';

const COLUMNS = 40;
const STARS = 90;
const H0 = 100; // curtain gradients are drawn in these units, then scaled to each column's height

export interface GuideSet {
  guides: Guide[];
  /** Note name per semitone from the bottom of the field. */
  names: string[];
}

export class Sky {
  private w = 0;
  private h = 0;
  private bg: CanvasGradient | null = null;
  private ridge: Path2D | null = null;
  private ridgeH = 0;
  private readonly stars: Float32Array; // x, y, size, phase, rate per star
  private readonly cur = new Float32Array(COLUMNS);
  private readonly smooth = new Float32Array(COLUMNS);
  private readonly drape: CanvasGradient[] = [];

  private readonly ctx: CanvasRenderingContext2D;

  constructor(ctx: CanvasRenderingContext2D) {
    this.ctx = ctx;
    // Deterministic stars, so the card and the full view share a sky.
    this.stars = new Float32Array(STARS * 5);
    let s = 7;
    const rnd = (): number => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
    for (let i = 0; i < STARS; i++) {
      this.stars.set([rnd(), rnd() ** 1.4 * 0.7, 0.5 + rnd() * 1.1, rnd() * 6.28, 0.4 + rnd() * 1.2], i * 5);
    }
    for (const [hue, light] of CURTAINS) {
      const g = ctx.createLinearGradient(0, 0, 0, H0);
      g.addColorStop(0, `hsla(${hue}, 80%, ${light}%, 0.05)`);
      g.addColorStop(0.62, `hsla(${hue}, 85%, ${light}%, 0.42)`);
      g.addColorStop(0.9, `hsla(${hue}, 90%, ${light + 12}%, 0.62)`);
      g.addColorStop(1, `hsla(${hue}, 90%, ${light + 12}%, 0)`);
      this.drape.push(g);
    }
  }

  /** Height in pixels of the ridge silhouette: the note labels sit on it. */
  get ground(): number {
    return this.ridgeH;
  }

  resize(w: number, h: number): void {
    this.w = w;
    this.h = h;
    const g = this.ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#04061a');
    g.addColorStop(0.55, '#0a1233');
    g.addColorStop(1, '#0b2a33');
    this.bg = g;
    this.ridgeH = Math.max(34, h * 0.1);
    const p = new Path2D();
    p.moveTo(0, h);
    const n = 48;
    for (let i = 0; i <= n; i++) {
      const u = i / n;
      const rise = Math.sin(u * 9.1 + 1) * 0.28 + Math.sin(u * 23 + 2) * 0.16 + Math.sin(u * 51) * 0.07;
      p.lineTo(u * w, h - this.ridgeH * (0.62 + rise));
    }
    p.lineTo(w, h);
    p.closePath();
    this.ridge = p;
  }

  /** Draws the whole sky for time `t`; `bands` are 0..1 spectrum bands, low to high. */
  draw(t: number, bands: Float32Array, set: GuideSet, lit: readonly number[]): void {
    const { ctx, w, h } = this;
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;
    ctx.fillStyle = this.bg!;
    ctx.fillRect(0, 0, w, h);
    this.drawStars(t);
    this.drawCurtains(t, bands);
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = '#030811';
    ctx.fill(this.ridge!);
    this.drawGuides(set, lit);
  }

  private drawStars(t: number): void {
    const { ctx, w, h, stars } = this;
    ctx.fillStyle = '#dfeaff';
    for (let i = 0; i < STARS; i++) {
      const o = i * 5;
      ctx.globalAlpha = 0.25 + 0.5 * (0.5 + 0.5 * Math.sin(t * stars[o + 4]! + stars[o + 3]!));
      ctx.fillRect(stars[o]! * w, stars[o + 1]! * h, stars[o + 2]!, stars[o + 2]!);
    }
    ctx.globalAlpha = 1;
  }

  private drawCurtains(t: number, bands: Float32Array): void {
    const { ctx, w, h, cur, smooth } = this;
    const colW = w / COLUMNS;
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < COLUMNS; i++) {
      const bi = Math.min(bands.length - 1, Math.floor((i / COLUMNS) * bands.length));
      const idle = 0.5 + 0.5 * Math.sin(t * 0.45 + i * 0.37) * Math.sin(t * 0.21 - i * 0.16 + 1);
      const target = 0.12 + 0.1 * idle + 0.62 * bands[bi]!;
      cur[i] = cur[i]! + (target - cur[i]!) * 0.22;
    }
    for (let i = 0; i < COLUMNS; i++) {
      smooth[i] = (cur[Math.max(0, i - 1)]! + 2 * cur[i]! + cur[Math.min(COLUMNS - 1, i + 1)]!) / 4;
    }
    const last = CURTAINS.length - 1;
    for (let i = 0; i < COLUMNS; i++) {
      const hgt = h * 0.62 * Math.min(1, smooth[i]!);
      const sway = Math.sin(t * 0.6 + i * 0.5) * colW * 0.35;
      const p = (i / (COLUMNS - 1)) * last;
      const a = Math.min(last - 1, Math.floor(p));
      const f = p - a;
      ctx.save();
      ctx.translate(i * colW + sway, 0);
      ctx.scale(1, hgt / H0);
      ctx.globalAlpha = 1 - f;
      ctx.fillStyle = this.drape[a]!;
      ctx.fillRect(0, 0, colW + 1, H0);
      ctx.globalAlpha = f;
      ctx.fillStyle = this.drape[a + 1]!;
      ctx.fillRect(0, 0, colW + 1, H0);
      ctx.restore();
    }
    ctx.globalAlpha = 1;
  }

  private drawGuides(set: GuideSet, lit: readonly number[]): void {
    const { ctx, w, h } = this;
    ctx.globalCompositeOperation = 'source-over';
    const labelY = h - Math.max(10, this.ridgeH * 0.32);
    const every = set.guides.length > 1 ? (set.guides[1]!.x - set.guides[0]!.x) * w : w;
    ctx.font = `${w < 480 ? 9 : 11}px ui-sans-serif, system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = 1;
    for (const g of set.guides) {
      const x = Math.round(g.x * w) + 0.5;
      const on = lit.includes(g.semis);
      ctx.strokeStyle = on ? 'rgba(190, 255, 235, 0.5)' : g.root ? 'rgba(190, 215, 255, 0.16)' : 'rgba(190, 215, 255, 0.07)';
      ctx.beginPath();
      ctx.moveTo(x, h * 0.08);
      ctx.lineTo(x, h - this.ridgeH * 0.7);
      ctx.stroke();
      // Label every guide when they have room, otherwise the roots and the lit ones.
      if (g.root || on || every >= 30) {
        ctx.fillStyle = on ? '#c8ffee' : g.root ? 'rgba(205, 225, 255, 0.7)' : 'rgba(205, 225, 255, 0.55)';
        const text = set.names[g.semis] ?? '';
        const half = ctx.measureText(text).width / 2 + 3;
        ctx.fillText(text, Math.min(w - half, Math.max(half, x)), labelY);
      }
    }
  }
}
