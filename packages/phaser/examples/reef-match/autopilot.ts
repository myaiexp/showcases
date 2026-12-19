// The autopilot: plays the swap that clears the most, favouring the level's goals, ties broken by the seeded rng
import { type Board, validSwaps } from './board.ts';
import type { Intent } from './input.ts';
import { type Level, type Progress, goalValue } from './levels.ts';
import type { Rng } from './rng.ts';
import { previewClear } from './turn.ts';

export interface View {
  board: Board;
  level: Level;
  progress: Progress;
  rng: Rng;
}

export function think(v: View): Intent {
  let best = -1;
  let picks: [number, number][] = [];
  for (const [a, c] of validSwaps(v.board)) {
    const clear = previewClear(v.board, a, c);
    if (!clear) continue;
    let value = clear.cleared.length + clear.spawned.length * 4 + clear.sandBroken.length * 3;
    for (const g of v.level.goals) {
      if (goalValue(g, v.progress) >= g.n) continue;
      if (g.type === 'collect') value += clear.counts[g.kind]! * 2;
    }
    if (value > best) {
      best = value;
      picks = [[a, c]];
    } else if (value === best) picks.push([a, c]);
  }
  return { swap: picks.length ? picks[v.rng.int(picks.length)]! : null };
}
