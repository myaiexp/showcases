// The game state: shop positions, catchment counts, rounds of best responses animated with transitions
import * as d3 from 'd3';
import type { Stage } from '../../shared/stage.ts';
import { GRID, SHOPS, YOU } from './data.ts';
import { bestResponse, bunched, centroid, meanDistance, scatter, shares, type Shop } from './market.ts';

export interface Trail {
  from: Shop;
  ctrl: Shop;
  to: Shop;
}

export interface Game {
  readonly res: Float64Array;
  readonly shops: Shop[];
  readonly counts: number[];
  readonly round: number;
  readonly busy: boolean;
  readonly trail: Trail | null;
  /** The shops that move in a round (every shop, or just the rivals). */
  movers: number[];
  /** Average distance of the movers from the centre now and when round 1 began; and whether that is Hotelling's pull. */
  mood(): { round: number; start: number; now: number; bunched: boolean };
  /** Called whenever something changed; the view redraws once per frame. */
  onChange(fn: () => void): void;
  /** Called when the other shops stopped moving (a move ended, or a reset): the heat map's cue. */
  onSettle(fn: () => void): void;
  move(i: number, x: number, y: number): void;
  reset(seed: number): void;
  playRound(ms: number, done?: () => void): void;
}

const clamp = (v: number): number => Math.max(0.02, Math.min(0.98, v));
const bezier = (a: number, b: number, c: number, t: number): number => (1 - t) ** 2 * a + 2 * (1 - t) * t * b + t * t * c;

/** `host(i)` gives the element that carries shop `i`'s transition (they are interrupted with the stage). */
export function createGame(stage: Stage, res: Float64Array, seed: number, host: (i: number) => Element): Game {
  const shops = scatter(seed, SHOPS.length);
  const counts = shares(res, shops);
  const centre = centroid(res);
  let round = 0;
  let start = 0;
  let busy = false;
  let trail: Trail | null = null;
  let epoch = 0;
  let change = (): void => {};
  let settle = (): void => {};

  const recount = (): void => {
    const c = shares(res, shops);
    for (let k = 0; k < c.length; k++) counts[k] = c[k] as number;
    change();
  };

  const game: Game = {
    res,
    shops,
    counts,
    get round() {
      return round;
    },
    get busy() {
      return busy;
    },
    get trail() {
      return trail;
    },
    movers: shops.map((_, i) => i).filter((i) => i !== YOU),
    mood() {
      const mine = game.movers.map((i) => shops[i] as Shop);
      return { round, start, now: meanDistance(mine, centre), bunched: round > 0 && bunched(start, meanDistance(mine, centre)) };
    },
    onChange(fn) {
      change = fn;
    },
    onSettle(fn) {
      settle = fn;
    },
    move(i, x, y) {
      shops[i] = [clamp(x), clamp(y)];
      recount();
      if (i !== YOU) settle();
    },
    reset(nextSeed) {
      epoch++;
      for (let i = 0; i < shops.length; i++) d3.select(host(i)).interrupt('move');
      shops.splice(0, shops.length, ...scatter(nextSeed, SHOPS.length));
      round = 0;
      busy = false;
      trail = null;
      recount();
      settle();
    },
    playRound(ms, done) {
      if (busy) return;
      busy = true;
      const mine = game.movers.map((i) => shops[i] as Shop);
      if (round === 0) start = meanDistance(mine, centre);
      const mine0 = epoch;
      const queue = [...game.movers];
      const next = (): void => {
        if (mine0 !== epoch) return;
        const i = queue.shift();
        if (i === undefined) {
          round++;
          busy = false;
          trail = null;
          change();
          done?.();
          return;
        }
        const from = shops[i] as Shop;
        const to = bestResponse(res, shops, i, GRID);
        const len = Math.hypot(to[0] - from[0], to[1] - from[1]);
        if (len < 0.004) return next();
        const bend = (i % 2 === 0 ? 1 : -1) * 0.18 * len;
        const ctrl: Shop = [(from[0] + to[0]) / 2 - ((to[1] - from[1]) / len) * bend, (from[1] + to[1]) / 2 + ((to[0] - from[0]) / len) * bend];
        trail = { from, ctrl, to };
        d3.select(host(i))
          .transition('move')
          .duration(ms)
          .ease(d3.easeCubicInOut)
          .tween('pos', () => (t: number) => {
            shops[i] = [bezier(from[0], ctrl[0], to[0], t), bezier(from[1], ctrl[1], to[1], t)];
            recount();
          })
          .on('end', () => {
            if (mine0 !== epoch) return;
            settle();
            stage.after(120, next);
          });
      };
      next();
    },
  };
  return game;
}
