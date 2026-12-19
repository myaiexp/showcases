// Where each customer stands at time t, as a pure function of the model: floor geometry and placement
import * as d3 from 'd3';
import type { Mode, Served } from './queue.ts';
import { EXIT_TAIL } from './run.ts';

/** Minutes to walk from the door to a place in the queue, to step up to a till, to leave. */
const WALK = 0.5;
const STEP_UP = 0.3;
const MARGIN = 12;

export interface Floor {
  w: number;
  h: number;
  mode: Mode;
  tills: number;
  tillX: number[];
  /** The counters' top and height, where a customer stands being served, where lanes and the rope begin. */
  counterY: number;
  counterH: number;
  serviceY: number;
  laneY: number;
  snakeY: number;
  /** Distance between neighbours in a queue, and the dot radius that fits it. */
  step: number;
  radius: number;
  /** Snake only: the rope's corners from the front of the queue back, and the running length at each. */
  rope: [number, number][];
  ropeLength: number[];
  /** Lines only: where each lane's guide ends, the columns a long lane folds into and their spacing. */
  laneEnd: number;
  cols: number;
  colGap: number;
  /** How many places a queue holds; anyone further back stands in the last one. */
  slots: number;
}

export interface Pool {
  n: number;
  x: Float32Array;
  y: Float32Array;
  alpha: Float32Array;
  /** 0 waiting, 1 at a till, 2 leaving. */
  kind: Uint8Array;
  /** Minutes waited so far (waiting customers only). */
  waited: Float32Array;
  busy: Uint8Array;
}

export function makePool(capacity: number, tills: number): Pool {
  const c = capacity + 4;
  return {
    n: 0,
    x: new Float32Array(c),
    y: new Float32Array(c),
    alpha: new Float32Array(c),
    kind: new Uint8Array(c),
    waited: new Float32Array(c),
    busy: new Uint8Array(tills),
  };
}

const clamp = (lo: number, x: number, hi: number): number => Math.max(lo, Math.min(hi, x));

/**
 * Lays the floor out for `peak` waiting customers. Tills sit along the top, the queue region (a rope
 * that winds back and forth, or a lane under each till) takes the rest of the height down to a strip
 * at the bottom edge where customers come in (middle) and leave (right). The biggest spacing that keeps
 * the queue inside the floor is used, so a queued customer is never placed outside [0, w] x [0, h].
 */
export function makeFloor(w: number, h: number, mode: Mode, tills: number, peak: number): Floor {
  const inner = Math.max(40, w - 2 * MARGIN);
  const tillX = d3.range(tills).map((j) => MARGIN + ((j + 0.5) * inner) / tills);
  // A short floor (a card, a phone) packs the counters and the queue's start closer to the top.
  const k = clamp(0.55, h / 110, 1);
  const counterY = Math.round(8 * k);
  const counterH = Math.round(13 * k);
  const serviceY = counterY + counterH + Math.round(8 * k);
  const laneY = serviceY + Math.round(12 * k);
  const snakeY = laneY;
  const bottom = Math.max(laneY + 8, h - Math.round(12 * k));
  const room = bottom - laneY;
  const cap = Math.max(1, peak) + 2;
  const floor: Floor = {
    w, h, mode, tills, tillX, counterY, counterH, serviceY, laneY, snakeY,
    step: 12, radius: 4, rope: [], ropeLength: [0], laneEnd: bottom, cols: 1, colGap: 0, slots: cap,
  };
  if (mode === 'lines') {
    // Lanes run straight down; a lane too long for the floor folds into two or three columns.
    const cols = clamp(1, Math.ceil(cap / Math.max(1, Math.floor(room / 5))), 3);
    const rows = Math.ceil(cap / cols);
    floor.cols = cols;
    floor.step = Math.min(16, room / Math.max(1, rows));
    floor.slots = rows * cols;
    floor.radius = clamp(2, floor.step * 0.36, 4.8);
    floor.colGap = Math.min(2 * floor.radius + 1, (inner / tills - 6) / Math.max(1, cols - 1));
    return floor;
  }
  const xL = MARGIN + 4;
  const xR = w - MARGIN - 4;
  const width = Math.max(1, xR - xL);
  let step = 14;
  let rows = 1;
  let maxRows = 1;
  for (step of [14, 12, 10, 8.5, 7, 6, 5, 4.2]) {
    rows = Math.ceil((cap * step) / width);
    maxRows = 1 + Math.floor(room / (step * 0.85 + 2));
    if (rows <= maxRows) break;
  }
  // The rope winds over enough rows to span the queue region (the barrier is there before the queue is), or as many as the queue needs.
  rows = Math.min(maxRows, Math.max(rows, 1 + Math.ceil(room / 30), 3));
  const rowW = Math.min(width, Math.max(Math.min(width, 110), (cap * step) / rows));
  const left = w / 2 - rowW / 2;
  const right = w / 2 + rowW / 2;
  const gap = rows > 1 ? Math.min(34, room / (rows - 1)) : 0;
  for (let r = 0; r < rows; r++) {
    const y = snakeY + r * gap;
    floor.rope.push(r % 2 === 0 ? [left, y] : [right, y], r % 2 === 0 ? [right, y] : [left, y]);
  }
  for (let r = 1; r < floor.rope.length; r++) {
    const a = floor.rope[r - 1] ?? [0, 0];
    const b = floor.rope[r] ?? [0, 0];
    floor.ropeLength.push((floor.ropeLength[r - 1] ?? 0) + Math.hypot(b[0] - a[0], b[1] - a[1]));
  }
  floor.step = step;
  floor.radius = clamp(2.2, step * 0.36, 4.8);
  return floor;
}

/** The place `s` slots back in queue `q` (the snake has one queue, q = 0), written into `out`. */
export function slotXY(f: Floor, q: number, s: number, out: number[]): void {
  if (f.mode === 'lines') {
    const at = Math.max(0, Math.min(s, f.slots - 1));
    const i = Math.floor(at);
    const u = at - i;
    const spot = (n: number): [number, number] => [
      (f.tillX[q] ?? 0) + ((n % f.cols) - (f.cols - 1) / 2) * f.colGap,
      f.laneY + Math.floor(n / f.cols) * f.step,
    ];
    const a = spot(i);
    const b = spot(Math.min(i + 1, f.slots - 1));
    out[0] = a[0] + (b[0] - a[0]) * u;
    out[1] = a[1] + (b[1] - a[1]) * u;
    return;
  }
  const last = f.ropeLength.length - 1;
  const along = Math.min(s * f.step, f.ropeLength[last] ?? 0);
  let k = 1;
  while (k < last && (f.ropeLength[k] ?? 0) < along) k++;
  const a = f.rope[k - 1] ?? [0, f.snakeY];
  const b = f.rope[k] ?? a;
  const span = (f.ropeLength[k] ?? 0) - (f.ropeLength[k - 1] ?? 0);
  const u = span > 0 ? Math.min(1, (along - (f.ropeLength[k - 1] ?? 0)) / span) : 0;
  out[0] = a[0] + (b[0] - a[0]) * u;
  out[1] = a[1] + (b[1] - a[1]) * u;
}

const clamp01 = (x: number): number => Math.max(0, Math.min(1, x));
const ease = d3.easeCubicInOut;
const spot = [0, 0];

/**
 * Fills `pool` with everyone on the floor at `t`. Positions are interpolated from the model's times
 * (arrive, start, end) alone, so nothing accumulates between frames and any `t` can be drawn.
 * `lo` is a scan cursor the caller keeps between frames.
 */
export function place(f: Floor, at: number[], r: Served, t: number, pool: Pool, lo: { i: number; t: number }): void {
  pool.n = 0;
  pool.busy.fill(0);
  if (t < lo.t) lo.i = 0;
  lo.t = t;
  const n = at.length;
  while (lo.i < n && (r.end[lo.i] ?? 0) + EXIT_TAIL < t) lo.i++;
  for (let i = lo.i; i < n && (at[i] ?? 0) <= t; i++) {
    const end = r.end[i] ?? 0;
    if (end + EXIT_TAIL < t || pool.n >= pool.x.length) continue;
    const till = r.till[i] ?? 0;
    const start = r.start[i] ?? 0;
    const q = f.mode === 'lines' ? till : 0;
    const k = pool.n++;
    const tx = f.tillX[till] ?? 0;
    let x: number;
    let y: number;
    let kind = 0;
    let alpha = 1;
    if (t >= end) {
      const e = clamp01((t - end) / EXIT_TAIL);
      // Along the counters to the right edge, then down it to the exit at the bottom.
      const out = f.w - 6;
      const a = clamp01(e / 0.4);
      const b = clamp01((e - 0.4) / 0.6);
      x = tx + (out - tx) * ease(a);
      y = f.serviceY + (f.h + 10 - f.serviceY) * ease(b);
      kind = 2;
      alpha = 1 - e * e;
    } else {
      // Slots ahead of me still count while they step up to the till, shrinking away as they go.
      let s = 0;
      for (let j = i - 1; j >= lo.i; j--) {
        if (f.mode === 'lines' && r.till[j] !== till) continue;
        const d = (t - (r.start[j] ?? 0)) / STEP_UP;
        if (d >= 1) break;
        s += d <= 0 ? 1 : 1 - ease(d);
      }
      slotXY(f, q, s, spot);
      const u = ease(clamp01((t - (at[i] ?? 0)) / WALK));
      x = f.w / 2 + ((spot[0] ?? 0) - f.w / 2) * u;
      y = f.h + 10 + ((spot[1] ?? 0) - f.h - 10) * u;
      if (t >= start) {
        const b = ease(clamp01((t - start) / STEP_UP));
        x += (tx - x) * b;
        y += (f.serviceY - y) * b;
        kind = 1;
        if (pool.busy[till] !== undefined) pool.busy[till] = 1;
      }
    }
    pool.x[k] = x;
    pool.y[k] = y;
    pool.alpha[k] = alpha;
    pool.kind[k] = kind;
    pool.waited[k] = kind === 0 ? t - (at[i] ?? 0) : 0;
  }
}
