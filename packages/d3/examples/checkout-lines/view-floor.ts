// The two shop floors on one canvas: tills as counters, a rope or lanes, customers as dots
import * as d3 from 'd3';
import { LINES, LONG_COLOR, SHOPS, SNAKE } from './data.ts';
import { makeFloor, makePool, place, type Floor, type Pool } from './place.ts';
import type { Mode } from './queue.ts';
import { LONG_WAIT, type Run } from './run.ts';

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

interface Shop {
  mode: Mode;
  color: string;
  bright: string;
  rect: Rect;
  floor: Floor | null;
  pool: Pool | null;
  lo: { i: number; t: number };
}

export interface FloorView {
  /** Sets where each floor sits on the canvas (and rebuilds the floors for the current run). */
  layout(rects: Record<Mode, Rect>): void;
  /** Rebuilds the floors and pools for a new run. */
  setRun(run: Run): void;
  draw(t: number, fade: number): void;
}

const mix = (c: string): string => d3.color(c)?.brighter(1.1).formatHex() ?? '#fff';

export function createFloorView(context: CanvasRenderingContext2D): FloorView {
  const ctx = context;
  const zero: Rect = { x: 0, y: 0, w: 0, h: 0 };
  const shops: Record<Mode, Shop> = {
    snake: { mode: 'snake', color: SNAKE.color, bright: mix(SNAKE.color), rect: zero, floor: null, pool: null, lo: { i: 0, t: 0 } },
    lines: { mode: 'lines', color: LINES.color, bright: mix(LINES.color), rect: zero, floor: null, pool: null, lo: { i: 0, t: 0 } },
  };
  let current: Run | null = null;

  const rebuild = (): void => {
    if (!current) return;
    for (const shop of SHOPS) {
      const s = shops[shop.key];
      const r = current.shops[s.mode];
      if (s.rect.w < 20 || s.rect.h < 20) continue;
      s.floor = makeFloor(s.rect.w, s.rect.h, s.mode, current.params.tills, r.waiting);
      s.pool = makePool(r.occupancy, current.params.tills);
      s.lo = { i: 0, t: 0 };
    }
  };

  function drawFloor(s: Shop, t: number, fade: number): void {
    const { floor, pool, rect } = s;
    if (!floor || !pool || !current) return;
    ctx.clearRect(rect.x - 1, rect.y - 1, rect.w + 2, rect.h + 2);
    ctx.save();
    ctx.translate(rect.x, rect.y);
    ctx.beginPath();
    ctx.roundRect(0, 0, rect.w, rect.h, 12);
    ctx.fillStyle = 'rgba(255,255,255,0.045)';
    ctx.fill();
    ctx.clip();
    ctx.globalAlpha = fade;
    const cw = Math.min(44, ((rect.w - 24) / floor.tills) * 0.72);
    // The queue furniture: lanes in one shop, a rope in the other.
    ctx.strokeStyle = s.color;
    ctx.globalAlpha = fade * 0.4;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 2;
    ctx.setLineDash([0.1, 5]);
    ctx.beginPath();
    if (s.mode === 'lines') {
      for (const x of floor.tillX) {
        ctx.moveTo(x, floor.laneY - 4);
        ctx.lineTo(x, floor.laneEnd + 2);
      }
    } else {
      floor.rope.forEach(([x, y], k) => (k === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
    }
    ctx.stroke();
    ctx.setLineDash([]);
    // The door strip along the bottom edge: in at the middle, out at the right.
    ctx.lineWidth = 3;
    ctx.globalAlpha = fade * 0.3;
    ctx.beginPath();
    ctx.moveTo(rect.w / 2 - 14, rect.h - 2);
    ctx.lineTo(rect.w / 2 + 14, rect.h - 2);
    ctx.moveTo(rect.w - 14, rect.h - 2);
    ctx.lineTo(rect.w - 2, rect.h - 2);
    ctx.stroke();
    place(floor, current.a.at, current.shops[s.mode].served, t, pool, s.lo);
    // Counters: bright while serving.
    ctx.fillStyle = s.color;
    floor.tillX.forEach((x, j) => {
      ctx.globalAlpha = fade * (pool.busy[j] ? 0.95 : 0.3);
      ctx.beginPath();
      ctx.roundRect(x - cw / 2, floor.counterY, cw, floor.counterH, 4);
      ctx.fill();
    });
    for (let k = 0; k < pool.n; k++) {
      const kind = pool.kind[k] ?? 0;
      const long = kind === 0 && (pool.waited[k] ?? 0) > LONG_WAIT;
      ctx.fillStyle = long ? LONG_COLOR : kind === 1 ? s.bright : s.color;
      ctx.globalAlpha = fade * (pool.alpha[k] ?? 1) * (kind === 0 ? 0.9 : 1);
      ctx.beginPath();
      ctx.arc(pool.x[k] ?? 0, pool.y[k] ?? 0, floor.radius, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  return {
    layout(rects) {
      shops.snake.rect = rects.snake;
      shops.lines.rect = rects.lines;
      rebuild();
    },
    setRun(run) {
      current = run;
      rebuild();
    },
    draw(t, fade) {
      drawFloor(shops.snake, t, fade);
      drawFloor(shops.lines, t, fade);
    },
  };
}
