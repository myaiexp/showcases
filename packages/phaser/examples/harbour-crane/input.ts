// Human input: a tap, a click or the space bar releases the container
import * as Phaser from 'phaser';

/** What a player can ask for this tick. */
export interface Intent {
  drop: boolean;
}

export const NO_INTENT: Intent = { drop: false };

export class HumanInput {
  private space: Phaser.Input.Keyboard.Key | null;
  private tapped = false;
  private gate: () => boolean;

  /** `gate` says whether input counts right now (false while a panel or a fresh start swallows it). */
  constructor(scene: Phaser.Scene, gate: () => boolean) {
    this.gate = gate;
    this.space = scene.input.keyboard?.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE) ?? null;
    scene.input.on(Phaser.Input.Events.POINTER_DOWN, () => {
      if (this.gate()) this.tapped = true;
    });
  }

  read(): Intent {
    const key = this.space ? Phaser.Input.Keyboard.JustDown(this.space) : false;
    const drop = (this.tapped || key) && this.gate();
    this.tapped = false;
    return drop ? { drop: true } : NO_INTENT;
  }
}
