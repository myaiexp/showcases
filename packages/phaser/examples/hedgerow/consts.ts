// What main.ts hands both scenes: the flow, the stage, the event bus and the state the HUD reads
import type * as Phaser from 'phaser';
import type { Flow } from '../../shared/game/flow.ts';
import type { Stage } from '../../shared/stage.ts';
import type { Phase } from './autopilot.ts';

export interface HudState {
  seeds: number;
  lives: number;
  /** Waves started so far (the wave under way, or the last one). */
  wave: number;
  cleared: number;
  phase: Phase;
  /** Whole seconds until the next wave starts by itself, 0 while a wave runs. */
  countdown: number;
  /** Beetles still to come or alive in the current wave. */
  left: number;
  ff: number;
  score: number;
  result: { score: number; best: number | null; isNew: boolean; waves: number } | null;
}

export interface GameCtx {
  flow: Flow;
  stage: Stage;
  /** 'state' (world to HUD), 'next' and 'ff' (HUD to world). */
  bus: Phaser.Events.EventEmitter;
  hud: HudState;
}

export const PAL = {
  bar: 0x21301c,
  barEdge: 0x3d5a31,
  cream: '#f6efd8',
  gold: '#ffd166',
  leaf: '#8fd16a',
  rose: '#ff7a8a',
  ink: '#1a2616',
  panel: 0x1a2616,
  amber: 0xf2b632,
} as const;

export const startHud = (): HudState => ({
  seeds: 0, lives: 0, wave: 0, cleared: 0, phase: 'prep', countdown: 0, left: 0, ff: 1, score: 0, result: null,
});
