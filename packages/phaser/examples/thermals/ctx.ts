// Thermals: what main.ts hands both scenes, and the registry keys between them
import type { Flow } from '../../shared/game/flow.ts';
import type { Stage } from '../../shared/stage.ts';

export interface GameCtx {
  flow: Flow;
  stage: Stage;
}

/** Registry keys the world scene writes and the HUD scene reads. */
export const REG = {
  score: 'th-score',
  metres: 'th-metres',
  lanterns: 'th-lanterns',
  speed: 'th-speed',
  stalled: 'th-stalled',
  lifted: 'th-lifted',
  result: 'th-result',
} as const;

/** Points a lantern is worth, on top of the metres flown. */
export const LANTERN_POINTS = 20;
