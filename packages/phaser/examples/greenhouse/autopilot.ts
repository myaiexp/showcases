// The autopilot: plays the stored solution of the level, one step at a time
import { NONE, type Intent, type PilotView } from './game.ts';
import { LEVELS } from './levels.ts';
import type { Dir } from './sokoban.ts';

/** Pause between steps, on top of the glide itself. */
const GAP = 90;

export function think(view: PilotView): Intent {
  if (view.busy || view.time < view.memo.nextAt) return NONE;
  const move = LEVELS[view.level]?.solution[view.moves] as Dir | undefined;
  if (!move) return NONE;
  view.memo.nextAt = view.time + GAP;
  return { move, undo: false, restart: false };
}
