// Gravel Rally rig: car, ghost and next gate sprites placed from the models
import * as Phaser from 'phaser';
import { lockAt, type Car } from './car.ts';
import type { Pose } from './ghost.ts';
import type { Gate } from './track.ts';

const FRONT = 15;
const SIDE = 11;

export class Rig {
  private body: Phaser.GameObjects.Image;
  private shadow: Phaser.GameObjects.Image;
  private wheels: Phaser.GameObjects.Image[];
  private ghost: Phaser.GameObjects.Image;
  private gate: Phaser.GameObjects.Image;

  constructor(scene: Phaser.Scene) {
    this.gate = scene.add.image(0, 0, 'gr-gate').setDepth(3).setAlpha(0.9);
    scene.tweens.add({ targets: this.gate, alpha: 0.5, duration: 650, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    this.shadow = scene.add.image(0, 0, 'gr-shadow').setDepth(4).setScale(0.9, 0.8).setAlpha(0.8);
    this.ghost = scene.add.image(0, 0, 'gr-car').setDepth(5).setAlpha(0.45).setTint(0x8ff0ff).setVisible(false);
    this.wheels = [0, 1].map(() => scene.add.image(0, 0, 'gr-wheel').setDepth(7));
    this.body = scene.add.image(0, 0, 'gr-car').setDepth(8);
  }

  objects(): Phaser.GameObjects.GameObject[] {
    return [this.gate, this.shadow, this.ghost, this.body, ...this.wheels];
  }

  place(c: Car): void {
    this.body.setPosition(c.x, c.y).setRotation(c.a);
    this.shadow.setPosition(c.x + 6, c.y + 8).setRotation(c.a);
    const ca = Math.cos(c.a);
    const sa = Math.sin(c.a);
    const turn = c.a + c.wheel * lockAt(Math.abs(c.u));
    this.wheels.forEach((w, i) => {
      const side = i === 0 ? -1 : 1;
      w.setPosition(c.x + ca * FRONT - sa * SIDE * side, c.y + sa * FRONT + ca * SIDE * side).setRotation(turn);
    });
  }

  placeGhost(p: Pose | null): void {
    if (p) this.ghost.setPosition(p.x, p.y).setRotation(p.a).setVisible(true);
    else this.ghost.setVisible(false);
  }

  placeGate(g: Gate): void {
    this.gate.setPosition(g.x, g.y).setRotation(g.a + Math.PI / 2);
  }
}
