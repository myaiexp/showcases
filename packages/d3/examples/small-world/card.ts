// Small World card script: rewiring sweeps up from 0.0001 to 0.3 and back on a log scale, a chain lit between two people
import type { Stage } from '../../shared/stage.ts';
import { CARD_P_MAX, CARD_PERIOD, P_MIN } from './data.ts';

export const CARD_STEP_MS = 100;

/** Rewiring probability at `ms` into the loop: up for half the period, then back down, even in log p. */
export function cardP(ms: number): number {
  const phase = (ms % CARD_PERIOD) / CARD_PERIOD;
  const tri = phase < 0.5 ? phase * 2 : 2 - phase * 2;
  return Math.exp(Math.log(P_MIN) + tri * (Math.log(CARD_P_MAX) - Math.log(P_MIN)));
}

export function runCard(stage: Stage, setP: (p: number, ms: number) => void): void {
  stage.every(CARD_STEP_MS, (i) => setP(cardP(i * CARD_STEP_MS), CARD_STEP_MS * 1.2));
}
