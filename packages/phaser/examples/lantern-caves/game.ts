// What the Lantern Caves scenes share: the status the world writes, the touch pad the HUD writes, the bus
import type * as Phaser from 'phaser';
import type { Flow } from '../../shared/game/flow.ts';
import type { Stage } from '../../shared/stage.ts';

export interface Status {
  score: number;
  crystals: number;
  total: number;
  /** 0 to 1 */
  oil: number;
  /** Cave number, 0 first. */
  cave: number;
  /** Why the run ended, for the over panel. */
  ending: string;
  isNew: boolean;
}

/** Written by the HUD from the thumb-stick and the jump button, read by the world's human input. */
export interface Pad {
  dir: number;
  jump: boolean;
}

export interface GameCtx {
  flow: Flow;
  stage: Stage;
  /** World to HUD: 'toast' (title, sub, colour). */
  bus: Phaser.Events.EventEmitter;
  status: Status;
  pad: Pad;
}
