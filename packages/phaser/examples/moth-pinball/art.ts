// Moth drawing helpers: seeded random, canvases, height pairs, dome layers
import { normalCanvas } from '../../shared/game/normals.ts';

export function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function canvas(w: number, h: number): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(w));
  c.height = Math.max(1, Math.round(h));
  return c;
}

/** 'c' paints colour, 'h' paints the same picture as grey height (0 low, 255 high). */
export type Mode = 'c' | 'h';
export type Draw = (ctx: CanvasRenderingContext2D, mode: Mode) => void;

/** Picks the colour in colour mode and a grey of that height in height mode. */
export const tone = (mode: Mode, colour: string, grey: number): string => (mode === 'c' ? colour : `rgb(${grey | 0},${grey | 0},${grey | 0})`);

/** Runs `draw` into a colour canvas and a height canvas and returns the colour and its normal map. */
export function litPair(w: number, h: number, draw: Draw, strength = 2): [HTMLCanvasElement, HTMLCanvasElement] {
  const colour = canvas(w, h);
  const height = canvas(w, h);
  draw(colour.getContext('2d')!, 'c');
  draw(height.getContext('2d')!, 'h');
  return [colour, normalCanvas(height, strength)];
}

const hex = (s: string): [number, number, number] => [parseInt(s.slice(1, 3), 16), parseInt(s.slice(3, 5), 16), parseInt(s.slice(5, 7), 16)];
export function mix(a: string, b: string, t: number): string {
  const [r1, g1, b1] = hex(a);
  const [r2, g2, b2] = hex(b);
  return `rgb(${Math.round(r1 + (r2 - r1) * t)},${Math.round(g1 + (g2 - g1) * t)},${Math.round(b1 + (b2 - b1) * t)})`;
}

/**
 * Stacks `n` fills of `shape`, each one inset a little more and a little higher than the last,
 * so the height map rises to a dome and the colour runs from `c0` at the rim to `c1` on top.
 */
export function dome(ctx: CanvasRenderingContext2D, mode: Mode, n: number, c0: string, c1: string, shape: (t: number) => void): void {
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1);
    ctx.fillStyle = tone(mode, mix(c0, c1, t), 30 + 225 * Math.sqrt(t));
    ctx.beginPath();
    shape(t);
    ctx.fill();
  }
}

/** Soft round dot: the particle texture. */
export function dot(size: number, colour: string): HTMLCanvasElement {
  const c = canvas(size, size);
  const g = c.getContext('2d')!;
  const grad = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  grad.addColorStop(0, colour);
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, size, size);
  return c;
}
