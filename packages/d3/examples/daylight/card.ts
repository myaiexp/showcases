// The card's script: a year at noon UTC from the June solstice round, then a day at the solstice, looping
import { wrapDay, type State } from './state.ts';

export const SOLSTICE = 172;
export const YEAR_MS = 9000;
export const DAY_MS = 7000;
export const LOOP_MS = YEAR_MS + DAY_MS;

/** The date and time shown `ms` into the script. Starts and ends on the same instant, so it loops. */
export function cardState(ms: number): Partial<State> {
  const t = ((ms % LOOP_MS) + LOOP_MS) % LOOP_MS;
  if (t < YEAR_MS) return { day: wrapDay(SOLSTICE + (365 * t) / YEAR_MS), hour: 12 };
  return { day: SOLSTICE, hour: (12 + (24 * (t - YEAR_MS)) / DAY_MS) % 24 };
}
