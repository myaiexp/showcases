// Night city atmosphere: the sky behind the city and the rain layer over it
import type { Textmodifier } from 'textmode.js';
import { seeded } from '@/random.ts';

interface Star {
  az: number;
  alt: number;
  glyph: string;
  phase: number;
}

export interface Drop {
  u: number;
  v: number;
  speed: number;
  small: boolean;
}

export const MAX_DROPS = 320;
const FIELD = 1.3; // radians of sky across the screen width
const MOON_AZ = 0.55;

export function makeStars(count: number): Star[] {
  const rand = seeded(77);
  return Array.from({ length: count }, () => ({
    az: rand() * Math.PI * 2,
    alt: Math.pow(rand(), 0.8),
    glyph: rand() < 0.15 ? '+' : rand() < 0.5 ? '*' : '.',
    phase: rand() * 40,
  }));
}

export function makeDrops(): Drop[] {
  const rand = seeded(31);
  return Array.from({ length: MAX_DROPS }, () => ({ u: rand(), v: rand(), speed: 22 + rand() * 20, small: rand() < 0.4 }));
}

const wrapAngle = (a: number): number => ((((a + Math.PI) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2)) - Math.PI;

/** Gradient, stars and moon. `heading` and `pitch` come from the camera, so the sky turns with it. */
export function drawSky(t: Textmodifier, stars: Star[], heading: number, pitch: number, secs: number): void {
  const { cols, rows, cellWidth, cellHeight } = t.grid!;
  t.background(5, 7, 16);
  const bands = 10;
  t.char(' ');
  for (let b = 0; b < bands; b++) {
    const k = b / (bands - 1);
    t.cellColor(5 + 24 * k * k, 7 + 20 * k * k, 16 + 48 * k);
    t.push();
    t.translate(0, -rows / 2 + ((b + 0.5) * rows) / bands);
    t.rect(cols, rows / bands + 1);
    t.pop();
  }
  const lift = pitch * rows * 0.75;
  for (const s of stars) {
    const x = wrapAngle(s.az - heading) * (cols / FIELD);
    const y = -rows / 2 + s.alt * rows * 0.7 - lift;
    if (Math.abs(x) > cols / 2 || y < -rows / 2 || y > rows * 0.1) continue;
    const tw = 0.55 + 0.45 * Math.sin(secs * 1.6 + s.phase);
    t.char(s.glyph);
    t.charColor(190 * tw + 40, 205 * tw + 40, 255);
    t.cellColor(0, 0, 0, 0);
    t.push();
    t.translate(x, y);
    t.point();
    t.pop();
  }
  const mx = wrapAngle(MOON_AZ - heading) * (cols / FIELD);
  const my = -rows * 0.26 - lift;
  const r = Math.max(2, rows * 0.075);
  const wide = cellHeight / cellWidth;
  t.char(' ');
  for (const [scale, c] of [
    [3.2, [14, 20, 44]],
    [2.2, [22, 32, 66]],
    [1.5, [40, 56, 104]],
    [1, [196, 210, 240]],
  ] as const) {
    t.cellColor(c[0], c[1], c[2]);
    t.push();
    t.translate(mx, my);
    t.ellipse(r * 2 * scale * wide, r * 2 * scale);
    t.pop();
  }
  // Maria: a few darker patches on the disc.
  t.cellColor(150, 166, 204);
  for (const [dx, dy, s] of [[-0.3, -0.2, 0.34], [0.25, 0.15, 0.28], [-0.1, 0.4, 0.18]] as const) {
    t.push();
    t.translate(mx + dx * r * wide, my + dy * r);
    t.ellipse(r * s * 2 * wide, r * s * 2);
    t.pop();
  }
}

/** Slanted strokes that fall and wrap; positions are fractions of the layer, so a resize keeps them. */
export function drawRain(t: Textmodifier, drops: Drop[], dt: number): void {
  const { cols, rows } = t.grid!;
  t.clear();
  const n = Math.min(MAX_DROPS, Math.round((cols * rows) / 55));
  t.cellColor(0, 0, 0, 0);
  for (let i = 0; i < n; i++) {
    const d = drops[i]!;
    d.v += (d.speed * dt) / rows;
    d.u -= (d.speed * 0.32 * dt) / cols;
    if (d.v > 1) {
      d.v -= 1;
      d.u = (d.u + 7.31 * (i + 1)) % 1;
    }
    d.u = ((d.u % 1) + 1) % 1;
    const x = Math.floor(d.u * cols - cols / 2);
    const y = Math.floor(d.v * rows - rows / 2);
    t.char(d.small ? ',' : '/');
    t.charColor(150, 186, 238, d.small ? 130 : 190);
    t.push();
    t.translate(x, y);
    t.point();
    t.pop();
    if (!d.small) {
      t.charColor(120, 150, 210, 90);
      t.push();
      t.translate(x + 1, y - 1);
      t.point();
      t.pop();
    }
  }
}
