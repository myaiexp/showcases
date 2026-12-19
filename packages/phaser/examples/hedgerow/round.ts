// Hedgerow's round state: seeds, lives and the wave clock, with no Phaser in it
import type { Phase } from './autopilot.ts';
import { START_LIVES, START_SEEDS, score, waveBonus } from './economy.ts';
import { wave, type Spawn } from './waves.ts';

/** Seconds before the first wave, and between waves, before the next starts by itself. */
export const PREP = 20;
export const BREAK = 9;

export interface Round {
  seeds: number;
  lives: number;
  /** Waves started so far. */
  wave: number;
  cleared: number;
  phase: Phase;
  phaseTime: number;
  countdown: number;
  spawns: Spawn[];
  next: number;
  clock: number;
  ff: number;
  dead: boolean;
}

export function newRound(): Round {
  return {
    seeds: START_SEEDS, lives: START_LIVES, wave: 0, cleared: 0, phase: 'prep', phaseTime: 0, countdown: PREP,
    spawns: [], next: 0, clock: 0, ff: 1, dead: false,
  };
}

export function beginWave(r: Round): void {
  r.wave++;
  r.spawns = wave(r.wave);
  r.next = 0;
  r.clock = 0;
  r.phase = 'wave';
  r.phaseTime = 0;
  r.countdown = 0;
}

/** Advances the wave clock by `dt` and returns the spawns that came due. */
export function tickWave(r: Round, dt: number, out: Spawn[]): Spawn[] {
  out.length = 0;
  r.phaseTime += dt;
  if (r.phase !== 'wave') {
    r.countdown -= dt;
    return out;
  }
  r.clock += dt;
  while (r.next < r.spawns.length && r.spawns[r.next]!.at <= r.clock) out.push(r.spawns[r.next++]!);
  return out;
}

/** Spawns not yet released. */
export const unspawned = (r: Round): number => r.spawns.length - r.next;

/** The wave is done (all released, none alive): pay the bonus and open the break. */
export function endWave(r: Round): void {
  r.cleared++;
  r.seeds += waveBonus(r.wave);
  r.phase = 'break';
  r.phaseTime = 0;
  r.countdown = BREAK;
}

export const scoreOf = (r: Round): number => score(r.cleared, r.seeds);
