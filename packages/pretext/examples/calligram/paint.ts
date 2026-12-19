// Canvas painting: the paper ground (made once), the poured lines, handles and caption
import { SANS, SERIF } from '../../shared/fonts.ts';
import type { PouredLine, Pt } from './pour.ts';
import type { Piece } from './texts.ts';

const PAPER = '#f2e9d6';

function rng(seed: number): () => number {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Warm paper with grain, fibres and a soft vignette, painted once per size. */
export function makePaper(w: number, h: number, dpr: number): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = Math.round(w * dpr);
  c.height = Math.round(h * dpr);
  const g = c.getContext('2d')!;
  g.scale(dpr, dpr);
  g.fillStyle = PAPER;
  g.fillRect(0, 0, w, h);
  const rand = rng(7);
  const tile = document.createElement('canvas');
  tile.width = tile.height = 96;
  const tg = tile.getContext('2d')!;
  const img = tg.createImageData(96, 96);
  for (let i = 0; i < img.data.length; i += 4) {
    const dark = rand() < 0.5;
    img.data[i] = img.data[i + 1] = img.data[i + 2] = dark ? 90 : 255;
    img.data[i + 3] = Math.floor(rand() * (dark ? 16 : 22));
  }
  tg.putImageData(img, 0, 0);
  g.fillStyle = g.createPattern(tile, 'repeat')!;
  g.fillRect(0, 0, w, h);
  g.lineWidth = 0.6;
  for (let i = 0, n = Math.round((w * h) / 5000); i < n; i++) {
    const x = rand() * w;
    const y = rand() * h;
    const a = rand() * Math.PI * 2;
    const len = 4 + rand() * 14;
    g.strokeStyle = rand() < 0.6 ? 'rgba(120,92,52,0.09)' : 'rgba(255,255,255,0.35)';
    g.beginPath();
    g.moveTo(x, y);
    g.quadraticCurveTo(x + Math.cos(a) * len * 0.5 + rand() * 3, y + Math.sin(a) * len * 0.5 + rand() * 3, x + Math.cos(a) * len, y + Math.sin(a) * len);
    g.stroke();
  }
  const v = g.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.3, w / 2, h / 2, Math.hypot(w, h) * 0.6);
  v.addColorStop(0, 'rgba(120,80,30,0)');
  v.addColorStop(1, 'rgba(120,80,30,0.2)');
  g.fillStyle = v;
  g.fillRect(0, 0, w, h);
  return c;
}

export type Scene = {
  w: number;
  h: number;
  lines: PouredLine[];
  piece: Piece;
  /** Vertical extent of the shape, over which the ink runs from its first colour to its second. */
  top: number;
  bottom: number;
  handles: Pt[] | null;
  active: number;
};

const mix = (a: number[], b: number[], t: number): string =>
  `rgb(${Math.round(a[0]! + (b[0]! - a[0]!) * t)},${Math.round(a[1]! + (b[1]! - a[1]!) * t)},${Math.round(a[2]! + (b[2]! - a[2]!) * t)})`;

const rgb = (c: number[]): string => `rgb(${c[0]},${c[1]},${c[2]})`;

export function draw(ctx: CanvasRenderingContext2D, paper: HTMLCanvasElement, s: Scene, dpr: number): void {
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.drawImage(paper, 0, 0, s.w, s.h);
  const [ink0, ink1] = s.piece.inks;
  ctx.textBaseline = 'alphabetic';
  const span = Math.max(1, s.bottom - s.top);
  for (const line of s.lines) {
    // Each line in the size it was poured at: the main size, or a finer grade at the tips.
    ctx.font = `400 ${line.px}px ${SERIF}`;
    ctx.fillStyle = mix(ink0, ink1, (line.y + line.lh / 2 - s.top) / span);
    const base = line.y + line.lh / 2 + line.px * 0.35;
    for (const word of line.words) ctx.fillText(word.text, word.x, base);
  }
  // Title and caption in the corner, like a plate's legend.
  ctx.fillStyle = rgb(ink0);
  ctx.font = `600 10.5px ${SANS}`;
  if ('letterSpacing' in ctx) (ctx as { letterSpacing: string }).letterSpacing = '1.6px';
  ctx.fillText(s.piece.title.toUpperCase(), 16, 24);
  if ('letterSpacing' in ctx) (ctx as { letterSpacing: string }).letterSpacing = '0px';
  ctx.globalAlpha = 0.7;
  ctx.font = `italic 400 12px ${SERIF}`;
  ctx.fillText(s.piece.caption, 16, 41);
  ctx.globalAlpha = 1;
  if (!s.handles) return;
  s.handles.forEach(([x, y], i) => {
    const on = i === s.active;
    ctx.beginPath();
    ctx.arc(x, y, on ? 9 : 6, 0, Math.PI * 2);
    ctx.fillStyle = on ? rgb(ink1) : 'rgba(242,233,214,0.8)';
    ctx.globalAlpha = on ? 0.95 : 0.55;
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = rgb(ink0);
    ctx.stroke();
  });
  ctx.globalAlpha = 1;
}
