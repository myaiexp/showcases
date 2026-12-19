// The rock pool's scenery: geometry, the pool outline, rim rocks, floor pebbles and cheap caustics
export interface Geo {
  cx: number;
  cy: number;
  /** Half extents of the pool. */
  hw: number;
  hh: number;
  /** One uniform length: everything round is drawn with it, so circles stay circles. */
  unit: number;
}

const TAU = Math.PI * 2;
/** Creature and ripple coordinates (-1..1) fill this much of the pool. */
const REACH = 0.88;

export function geoFor(w: number, h: number): Geo {
  const m = Math.max(10, Math.min(w, h) * 0.07);
  const hw = Math.max(20, w / 2 - m);
  const hh = Math.max(20, h / 2 - m);
  return { cx: w / 2, cy: h / 2, hw, hh, unit: Math.min(hw, hh) };
}

export const toPx = (g: Geo, u: number, v: number): [number, number] => [g.cx + u * g.hw * REACH, g.cy + v * g.hh * REACH];
export const fromPx = (g: Geo, x: number, y: number): [number, number] => [(x - g.cx) / (g.hw * REACH), (y - g.cy) / (g.hh * REACH)];

/** Outline point at angle `a`, a soft superellipse with a gentle wobble, scaled by `k`. */
function edge(g: Geo, a: number, k: number): [number, number] {
  const c = Math.cos(a);
  const s = Math.sin(a);
  const n = 3.2;
  const r = (1 + 0.035 * Math.sin(3 * a + 1) + 0.025 * Math.sin(5 * a + 2)) * k;
  const e = (Math.abs(c) ** n + Math.abs(s) ** n) ** (-1 / n);
  return [g.cx + c * e * g.hw * r, g.cy + s * e * g.hh * r];
}

export function tracePool(ctx: CanvasRenderingContext2D, g: Geo, k = 1): void {
  ctx.beginPath();
  for (let i = 0; i <= 72; i++) {
    const [x, y] = edge(g, (i / 72) * TAU, k);
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
}

/** A small seeded random stream, so scenery is the same every time. */
function seeded(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export interface Rock {
  a: number;
  out: number;
  r: number;
  shade: number;
}

export function makeRocks(): Rock[] {
  const rnd = seeded(7);
  return Array.from({ length: 34 }, (_, i) => ({ a: (i / 34) * TAU + rnd() * 0.12, out: 1.02 + rnd() * 0.07, r: 0.55 + rnd() * 0.7, shade: rnd() }));
}

export function drawRocks(ctx: CanvasRenderingContext2D, g: Geo, rocks: Rock[]): void {
  const m = Math.max(10, Math.min(g.cx * 2, g.cy * 2) * 0.07);
  for (const rk of rocks) {
    const [x, y] = edge(g, rk.a, rk.out);
    const r = m * 0.85 * rk.r;
    const l = 14 + rk.shade * 10;
    ctx.fillStyle = `hsl(${150 + rk.shade * 40} 12% ${l}%)`;
    ctx.beginPath();
    ctx.ellipse(x, y, r * 1.15, r * 0.9, rk.a, 0, TAU);
    ctx.fill();
    ctx.fillStyle = `hsla(${120 + rk.shade * 40} 30% 40% / 0.18)`;
    ctx.beginPath();
    ctx.ellipse(x - r * 0.2, y - r * 0.25, r * 0.7, r * 0.45, rk.a, 0, TAU);
    ctx.fill();
  }
}

export interface Stone {
  u: number;
  v: number;
  r: number;
  shade: number;
}

export function makeStones(): Stone[] {
  const rnd = seeded(31);
  return Array.from({ length: 46 }, () => ({ u: rnd() * 2 - 1, v: rnd() * 2 - 1, r: 0.012 + rnd() * 0.03, shade: rnd() }));
}

export function drawStones(ctx: CanvasRenderingContext2D, g: Geo, stones: Stone[]): void {
  for (const s of stones) {
    const [x, y] = toPx(g, s.u, s.v);
    ctx.fillStyle = `hsl(${170 + s.shade * 30} 22% ${18 + s.shade * 14}% / 0.8)`;
    ctx.beginPath();
    ctx.ellipse(x, y, s.r * g.unit * 1.3, s.r * g.unit, s.shade * 3, 0, TAU);
    ctx.fill();
  }
}

/** One seamless tile of bright light-net curves: periodic sines, thresholded into thin ridges. */
export function makeCausticTile(size = 96): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const ctx = c.getContext('2d')!;
  const img = ctx.createImageData(size, size);
  for (let py = 0; py < size; py++) {
    for (let px = 0; px < size; px++) {
      const x = px / size;
      const y = py / size;
      const s1 = Math.sin(TAU * (3 * x + 0.12 * Math.sin(TAU * 2 * y)));
      const s2 = Math.sin(TAU * (2 * y + 0.12 * Math.sin(TAU * 3 * x)));
      const s3 = Math.sin(TAU * (2 * x + 2 * y) + 0.8 * Math.sin(TAU * (x - y)));
      const v = (s1 + s2 + s3) / 3;
      const o = (py * size + px) * 4;
      img.data[o] = 220;
      img.data[o + 1] = 255;
      img.data[o + 2] = 245;
      img.data[o + 3] = Math.round(255 * Math.exp(-v * v * 34));
    }
  }
  ctx.putImageData(img, 0, 0);
  return c;
}

/** Two drifting layers of the tile; where their nets cross the light flickers. */
export function drawCaustics(ctx: CanvasRenderingContext2D, g: Geo, tile: HTMLCanvasElement, t: number, strength: number): void {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const layers = [
    { s: g.unit * 1.7, dx: 9, dy: 5, a: 0.16 },
    { s: g.unit * 1.15, dx: -7, dy: 8, a: 0.12 },
  ];
  for (const l of layers) {
    ctx.globalAlpha = (l.a + strength * 0.12) * (0.85 + 0.15 * Math.sin(t * 0.7 + l.s));
    const ox = (((t * l.dx * 0.5) % l.s) + l.s) % l.s;
    const oy = (((t * l.dy * 0.5) % l.s) + l.s) % l.s;
    for (let x = g.cx - g.hw - ox; x < g.cx + g.hw; x += l.s) {
      for (let y = g.cy - g.hh - oy; y < g.cy + g.hh; y += l.s) ctx.drawImage(tile, x, y, l.s, l.s);
    }
  }
  ctx.restore();
}
