// What main.ts hands both scenes, and the registry keys they talk through
import type { Flow } from '../../shared/game/flow.ts';
import type { Stage } from '../../shared/stage.ts';

export interface GameCtx {
  flow: Flow;
  stage: Stage;
}

export interface Banner {
  id: number;
  text: string;
  sub: string;
  tone: 'ace' | 'good' | 'plain' | 'bad';
}

/** Registry keys the world scene writes and the HUD scene reads. */
export const REG = {
  hole: 'rg-hole',
  strokes: 'rg-strokes',
  card: 'rg-card',
  banner: 'rg-banner',
  result: 'rg-result',
} as const;
