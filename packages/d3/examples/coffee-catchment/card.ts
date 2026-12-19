// The card's script: rivals and you move to best spots in turn from a scattered start, then the city resets
import type { Stage } from '../../shared/stage.ts';
import { SEED } from './data.ts';
import type { Game } from './game.ts';

const ROUNDS = 4;
const SEEDS = [SEED, SEED + 11, SEED + 12];

/** Loops forever on stage timers: scatter, play four rounds, hold on the crowded result. */
export function runCard(stage: Stage, game: Game): void {
  game.movers = [0, 1, 2, 3, 4, 5];
  let cycle = 0;
  const begin = (): void => {
    game.reset(SEEDS[cycle % SEEDS.length] as number);
    cycle++;
    stage.after(1300, () => round(1));
  };
  const round = (r: number): void => {
    let moved = false;
    const go = (): void => {
      if (moved) return;
      moved = true;
      cancel();
      if (r < ROUNDS) stage.after(450, () => round(r + 1));
      else stage.after(2800, begin);
    };
    // A round never waits forever: a timer moves the loop on.
    const cancel = stage.after(9000, go);
    game.playRound(560, go);
  };
  begin();
}
