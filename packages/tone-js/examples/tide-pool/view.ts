// Tide Pool's canvas: rock pool seen from above, drifting creatures, caustics, pooled ripples, tinted by low bands
import type { Fit } from '../../shared/canvas.ts';
import { bands, type Ears } from '../../shared/fft.ts';
import { drawCritter } from './critters.ts';
import { Drift } from './creatures.ts';
import { CREATURES, hueOfMidi } from './data.ts';
import {
  drawCaustics, drawRocks, drawStones, fromPx, geoFor, makeCausticTile, makeRocks, makeStones, toPx, tracePool, type Geo,
} from './pool.ts';
import { Ripples } from './ripples.ts';

export interface View {
  /** Creature `i` sounded `midi`: it glows and a ripple leaves it. */
  pulse(i: number, midi: number): void;
  /** A pebble landed at pool coordinates (u, v). */
  ripple(u: number, v: number, midi: number, amp?: number): void;
  /** Pool coordinates of a point in the canvas (pixels). */
  toPool(px: number, py: number): { u: number; v: number; r: number };
  /** The creature under (px, py), or -1. */
  creatureAt(px: number, py: number): number;
  /** Drags creature `i` to (px, py). */
  drag(i: number, px: number, py: number): void;
  /** Where creature `i` is now, in pool coordinates. */
  position(i: number): { u: number; v: number };
  readonly clock: number;
  reset(): void;
  /** Draws one frame; `at` pins the clock (the card's replay time). */
  draw(dt: number, ears: Ears, at?: number): void;
  dispose(): void;
}

const BASS = 8;
/** A pebble's distance (in units) that reaches the highest tone. */
const REACH_UNITS = 1.15;

export function createView(fit: Fit): View {
  const { ctx } = fit;
  const drift = new Drift();
  const ripples = new Ripples();
  const rocks = makeRocks();
  const stones = makeStones();
  const tile = makeCausticTile();
  const glow = CREATURES.map(() => 0);
  const noteHue = CREATURES.map((c) => c.hue);
  const lows = new Float32Array(BASS);
  let clock = 0;
  let tint = 0;
  let geo: Geo = geoFor(fit.w, fit.h);
  let size: [number, number] = [fit.w, fit.h];
  const refit = (): void => {
    if (size[0] !== fit.w || size[1] !== fit.h) {
      size = [fit.w, fit.h];
      geo = geoFor(fit.w, fit.h);
    }
  };
  const critterSize = (i: number): number => Math.max(11, geo.unit * (CREATURES[i]!.kind === 'turtle' ? 0.115 : CREATURES[i]!.kind === 'minnows' ? 0.1 : 0.085));
  const px = (i: number): [number, number] => {
    const p = drift.at(i, clock);
    return toPx(geo, p.u, p.v);
  };

  function water(): void {
    const { cx, cy, hw, hh } = geo;
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(hw, hh));
    const lift = tint * 14;
    g.addColorStop(0, `hsl(190 62% ${14 + lift}%)`);
    g.addColorStop(0.7, `hsl(178 50% ${21 + lift * 0.8}%)`);
    g.addColorStop(1, `hsl(162 42% ${29 + lift * 0.5}%)`);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, fit.w, fit.h);
  }

  function frame(dt: number, ears: Ears, at: number | undefined): void {
    refit();
    clock = at ?? clock + dt;
    const { w, h } = fit;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#10171a';
    ctx.fillRect(0, 0, w, h);
    drawRocks(ctx, geo, rocks);

    // Water tint follows the lowest bands, eased so it breathes rather than flickers.
    bands(ears, BASS, 40, 400, lows);
    let lo = 0;
    for (const b of lows) lo += b;
    tint += (lo / BASS - tint) * Math.min(1, dt * 3);

    ctx.save();
    tracePool(ctx, geo);
    ctx.clip();
    water();
    drawStones(ctx, geo, stones);
    drawCaustics(ctx, geo, tile, clock, tint);
    for (let i = 0; i < CREATURES.length; i++) {
      glow[i] = Math.max(0, glow[i]! - dt * 1.1);
      const [x, y] = px(i);
      const ahead = drift.at(i, clock + 0.4);
      const [x2, y2] = toPx(geo, ahead.u, ahead.v);
      drawCritter(ctx, CREATURES[i]!.kind, {
        x, y, s: critterSize(i), heading: Math.atan2(y2 - y, x2 - x), t: clock, glow: glow[i]!, noteHue: noteHue[i]!, hue: CREATURES[i]!.hue,
      });
    }
    ripples.draw(ctx, geo, dt);
    // Shaded edge: the water deepens toward the rim.
    tracePool(ctx, geo);
    ctx.strokeStyle = 'rgba(2, 14, 18, 0.45)';
    ctx.lineWidth = Math.max(14, geo.unit * 0.12);
    ctx.stroke();
    ctx.restore();
    tracePool(ctx, geo);
    ctx.strokeStyle = 'rgba(190, 235, 225, 0.22)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }

  return {
    pulse(i, midi) {
      glow[i] = 1;
      noteHue[i] = hueOfMidi(midi);
      const p = drift.at(i, clock);
      ripples.add(p.u, p.v, noteHue[i]!, 0.85);
    },
    ripple: (u, v, midi, amp = 1) => ripples.add(u, v, hueOfMidi(midi), amp),
    toPool(x, y) {
      refit();
      const [u, v] = fromPx(geo, x, y);
      return { u, v, r: Math.min(1, Math.hypot(x - geo.cx, y - geo.cy) / (geo.unit * REACH_UNITS)) };
    },
    creatureAt(x, y) {
      refit();
      let best = -1;
      let bestD = Infinity;
      CREATURES.forEach((_, i) => {
        const [cx, cy] = px(i);
        const d = Math.hypot(x - cx, y - cy);
        if (d < Math.max(28, critterSize(i) * 1.6) && d < bestD) {
          best = i;
          bestD = d;
        }
      });
      return best;
    },
    drag(i, x, y) {
      const [u, v] = fromPx(geo, x, y);
      drift.place(i, clock, u, v);
    },
    position: (i) => drift.at(i, clock),
    get clock() {
      return clock;
    },
    reset() {
      ripples.clear();
      glow.fill(0);
    },
    draw: frame,
    dispose() {
      ripples.clear();
    },
  };
}
