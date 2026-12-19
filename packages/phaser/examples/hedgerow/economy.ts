// Hedgerow's seeds: what defenders cost, upgrade and sell for, and how a run is scored
import { DEFS, MAX_LEVEL, type Kind } from './defenders.ts';

export const START_SEEDS = 150;
export const START_LIVES = 8;
/** Share of everything spent on a defender that selling it returns. */
export const SELL_SHARE = 0.7;
/** Points per wave cleared in the score. */
export const WAVE_POINTS = 100;

export const cost = (kind: Kind): number => DEFS[kind].cost;

/** Price of the next level, or null at the top. */
export function upgradeCost(kind: Kind, level: number): number | null {
  return level >= MAX_LEVEL ? null : DEFS[kind].upgrades[level]!;
}

/** Everything spent on a defender standing at `level`. */
export function invested(kind: Kind, level: number): number {
  let sum = DEFS[kind].cost;
  for (let l = 0; l < level; l++) sum += DEFS[kind].upgrades[l]!;
  return sum;
}

/** What selling refunds: SELL_SHARE of the seeds spent, rounded down. */
export const sellValue = (kind: Kind, level: number): number => Math.floor(invested(kind, level) * SELL_SHARE);

/** Seeds paid when wave `n` is cleared. */
export const waveBonus = (n: number): number => 25 + 5 * n;

export const score = (wavesCleared: number, seeds: number): number => wavesCleared * WAVE_POINTS + Math.max(0, Math.floor(seeds));
