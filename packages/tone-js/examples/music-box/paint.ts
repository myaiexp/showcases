// Music Box: small canvas helpers: rounded rects, vertical gradients, colour ramps, glints
export function rr(c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number): void {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
}

export function vGrad(c: CanvasRenderingContext2D, y0: number, y1: number, stops: readonly (readonly [number, string])[]): CanvasGradient {
  const g = c.createLinearGradient(0, y0, 0, y1);
  for (const [at, col] of stops) g.addColorStop(at, col);
  return g;
}

export function hGrad(c: CanvasRenderingContext2D, x0: number, x1: number, stops: readonly (readonly [number, string])[]): CanvasGradient {
  const g = c.createLinearGradient(x0, 0, x1, 0);
  for (const [at, col] of stops) g.addColorStop(at, col);
  return g;
}

/** The brass shading down a cylinder lit from the upper left: dark rim, bright shoulder, dark belly. */
export const BRASS_STOPS: readonly (readonly [number, string])[] = [
  [0, '#4a2e0c'],
  [0.08, '#8e5f1e'],
  [0.21, '#f7e4a6'],
  [0.34, '#e2b45a'],
  [0.6, '#b17b2a'],
  [0.84, '#6b4412'],
  [1, '#2e1b06'],
];

const rgb = (hex: string): [number, number, number] => [parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16), parseInt(hex.slice(5, 7), 16)];

/** Blends two #rrggbb colours; k = 0 gives `a`, 1 gives `b`. */
export function mix(a: string, b: string, k: number): string {
  const [r1, g1, b1] = rgb(a);
  const [r2, g2, b2] = rgb(b);
  const f = Math.min(1, Math.max(0, k));
  return `rgb(${Math.round(r1 + (r2 - r1) * f)},${Math.round(g1 + (g2 - g1) * f)},${Math.round(b1 + (b2 - b1) * f)})`;
}

/** A four-point glint star of reach `r`, in the current fill colour. */
export function star(c: CanvasRenderingContext2D, x: number, y: number, r: number): void {
  const t = r * 0.16;
  c.beginPath();
  c.moveTo(x, y - r);
  c.quadraticCurveTo(x + t, y - t, x + r, y);
  c.quadraticCurveTo(x + t, y + t, x, y + r);
  c.quadraticCurveTo(x - t, y + t, x - r, y);
  c.quadraticCurveTo(x - t, y - t, x, y - r);
  c.fill();
}

/** Deterministic pseudo-random numbers, so the wood grain is the same on every paint. */
export function rng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
