// Human input: a tap or click on a tile (forwarded by the HUD) walks there; arrows and WASD step
import * as Phaser from 'phaser';
import type { Cell } from './grid.ts';
import { NONE, type Intent } from './autopilot.ts';
import type { GameCtx } from './game.ts';

export class Human {
  private readonly keys: Phaser.Input.Keyboard.Key[][];
  private tap: { x: number; y: number } | null = null;
  private readonly onTap = (x: number, y: number): void => {
    this.tap = { x, y };
  };

  constructor(scene: Phaser.Scene, ctx: GameCtx) {
    const kb = scene.input.keyboard!;
    const K = Phaser.Input.Keyboard.KeyCodes;
    // In DIRS order: up, right, down, left.
    this.keys = [
      [kb.addKey(K.UP), kb.addKey(K.W)],
      [kb.addKey(K.RIGHT), kb.addKey(K.D)],
      [kb.addKey(K.DOWN), kb.addKey(K.S)],
      [kb.addKey(K.LEFT), kb.addKey(K.A)],
    ];
    ctx.bus.on('tap', this.onTap);
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => ctx.bus.off('tap', this.onTap));
  }

  /** Forgets a tap that came in while the autopilot was playing (the one that started the run). */
  clear(): void {
    this.tap = null;
  }

  /** `cellAt` turns a game-pixel point into a floor tile (or null). A held key beats a tap. */
  read(cellAt: (x: number, y: number) => Cell | null): Intent {
    let step: number | null = null;
    this.keys.forEach((pair, d) => {
      if (pair.some((k) => k.isDown)) step = d;
    });
    const tap = this.tap;
    this.tap = null;
    if (step !== null) return { step, to: null };
    if (tap) {
      const to = cellAt(tap.x, tap.y);
      if (to) return { step: null, to };
    }
    return NONE;
  }
}
