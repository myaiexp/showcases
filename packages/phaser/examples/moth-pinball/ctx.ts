// What main.ts hands both scenes: the flow state machine and the stage
import type { Flow } from '../../shared/game/flow.ts';
import type { Stage } from '../../shared/stage.ts';

export interface GameCtx {
  flow: Flow;
  stage: Stage;
}

/** Registry keys the world scene writes and the HUD scene reads. */
export const REG = {
  score: 'mp-score',
  ball: 'mp-ball',
  mult: 'mp-mult',
  multiball: 'mp-multiball',
  lane: 'mp-lane',
  result: 'mp-result',
  toast: 'mp-toast',
} as const;
