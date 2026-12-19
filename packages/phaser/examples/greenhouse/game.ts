// What the Greenhouse scenes share: intent, status, bus, pad, insets
import type * as Phaser from 'phaser';
import type { Flow } from '../../shared/game/flow.ts';
import type { Stage } from '../../shared/stage.ts';
import type { Dir } from './sokoban.ts';

/** What a player (or the autopilot) asks for this tick. */
export interface Intent {
  move: Dir | null;
  undo: boolean;
  restart: boolean;
}

export const NONE: Readonly<Intent> = { move: null, undo: false, restart: false };

/** Written by the world every frame, read by the HUD. */
export interface Status {
  level: number;
  name: string;
  moves: number;
  par: number;
  home: number;
  pots: number;
  /** Best move count per level this round (null = not cleared yet). */
  best: (number | null)[];
  score: number;
  /** The finished human run beat the stored best (set right after the run ends). */
  isNew: boolean;
}

/** The thumb: the direction a swipe is currently holding (the HUD writes it, the world reads). */
export interface Pad {
  held: Dir | null;
}

/** CSS pixels the HUD takes at the top and bottom; the world fits its level between them. */
export interface Insets {
  top: number;
  bottom: number;
}

export interface GameCtx {
  flow: Flow;
  stage: Stage;
  /** HUD to world: 'undo', 'restart', 'goto' (level). World to HUD: 'cleared' (level, moves). Both: 'layout'. */
  bus: Phaser.Events.EventEmitter;
  status: Status;
  pad: Pad;
  insets: Insets;
}

/** What the autopilot may look at. */
export interface PilotView {
  level: number;
  /** Moves made on this level so far (the step in the solution). */
  moves: number;
  /** A step is gliding, or moves are queued. */
  busy: boolean;
  time: number;
  /** The earliest time the next step may start (the autopilot sets it). */
  memo: { nextAt: number };
}
