// What the After Hours scenes share: the status the world writes and the HUD reads, the bus, the insets
import type * as Phaser from 'phaser';
import type { Flow } from '../../shared/game/flow.ts';
import type { Stage } from '../../shared/stage.ts';

/** Written by the world every frame, read by the HUD. */
export interface Status {
  level: number;
  name: string;
  taken: number;
  total: number;
  /** The level clock, ms. */
  time: number;
  lives: number;
  score: number;
  /** Levels cleared this run. */
  cleared: number;
  /** The run ended with every level done (not out of lives). */
  escaped: boolean;
  /** The finished human run beat the stored best (set right after the run ends). */
  isNew: boolean;
}

/** CSS pixels the HUD takes at the top and bottom; the world fits its level between them. */
export interface Insets {
  top: number;
  bottom: number;
}

export interface GameCtx {
  flow: Flow;
  stage: Stage;
  /** HUD to world: 'tap' (game x, y). World to HUD: 'seen', 'cleared' (points, ms). Both: 'layout'. */
  bus: Phaser.Events.EventEmitter;
  status: Status;
  insets: Insets;
}
