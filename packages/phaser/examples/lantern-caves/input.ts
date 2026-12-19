// Human input: arrows or WASD with space (or up) to jump, the touch pad from the HUD, or a held mouse button
import * as Phaser from 'phaser';
import type { Pad } from './game.ts';
import type { Intent } from './rules.ts';

export class Human {
  private readonly scene: Phaser.Scene;
  private readonly pad: Pad;
  private readonly keys: Record<string, Phaser.Input.Keyboard.Key>;
  private readonly out: Intent = { dir: 0, jump: false };
  /** Mouse presses already down when play began: the press that started it must not walk or jump. */
  private swallow = false;

  constructor(scene: Phaser.Scene, pad: Pad) {
    this.scene = scene;
    this.pad = pad;
    this.keys = scene.input.keyboard!.addKeys('W,A,D,UP,LEFT,RIGHT,SPACE') as Record<string, Phaser.Input.Keyboard.Key>;
  }

  clear(): void {
    const p = this.scene.input.activePointer;
    this.swallow = !p.wasTouch && p.isDown;
  }

  /** `x`, `y` are the miner's world position, for steering by the mouse. */
  read(x: number, y: number): Intent {
    const k = this.keys;
    const o = this.out;
    let dir = (k.D!.isDown || k.RIGHT!.isDown ? 1 : 0) - (k.A!.isDown || k.LEFT!.isDown ? 1 : 0);
    let jump = k.SPACE!.isDown || k.UP!.isDown || k.W!.isDown;
    const pad = this.pad;
    if (Math.abs(pad.dir) > 0.25) dir = Math.sign(pad.dir);
    jump = jump || pad.jump;
    const p = this.scene.input.activePointer;
    if (this.swallow && !p.isDown) this.swallow = false;
    if (!this.swallow && p.isDown && !p.wasTouch) {
      const dx = p.worldX - x;
      if (Math.abs(dx) > 10) dir = Math.sign(dx);
      if (p.worldY < y - 40) jump = true;
    }
    o.dir = dir;
    o.jump = jump;
    return o;
  }
}
