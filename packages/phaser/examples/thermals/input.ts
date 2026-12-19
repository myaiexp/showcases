// Thermals input: hold anywhere (touch or mouse) or hold space to dive
import * as Phaser from 'phaser';
import type { Intent } from './intent.ts';

export class HumanInput {
  private space: Phaser.Input.Keyboard.Key | null;
  private scene: Phaser.Scene;
  private armed = false;

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
    this.space = scene.input.keyboard?.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE) ?? null;
  }

  /** A new run: the press that started it must be let go of before it counts as a dive. */
  rearm(): void {
    this.armed = false;
  }

  read(): Intent {
    const pointers = this.scene.input.manager.pointers;
    let down = this.space?.isDown ?? false;
    for (let i = 0; i < pointers.length && !down; i++) down = pointers[i]!.isDown;
    if (!down) this.armed = true;
    return { hold: this.armed && down };
  }
}
