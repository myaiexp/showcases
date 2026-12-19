// Hedgerow's thorn bolts: a pooled Arcade group; the scene overlaps it with the beetles
import * as Phaser from 'phaser';
import { K } from './textures.ts';

export const BOLTS = 48;
export const BOLT_SPEED = 520;

export class Bolt extends Phaser.Physics.Arcade.Image {
  dmg = 0;
  /** Game seconds left before it falls into the grass. */
  ttl = 0;
}

export class Bolts {
  readonly group: Phaser.Physics.Arcade.Group;
  private list: Bolt[] = [];

  constructor(scene: Phaser.Scene) {
    this.group = scene.physics.add.group();
    for (let i = 0; i < BOLTS; i++) {
      const b = new Bolt(scene, -999, -999, 'hr-bolt');
      scene.add.existing(b);
      this.group.add(b);
      b.setScale(1 / K).setDepth(25);
      (b.body as Phaser.Physics.Arcade.Body).setCircle(4 * K, 2 * K, 0);
      b.disableBody(true, true);
      this.list.push(b);
    }
  }

  fire(x: number, y: number, tx: number, ty: number, dmg: number, range: number): void {
    const b = this.list.find((q) => !q.active);
    if (!b) return;
    const a = Math.atan2(ty - y, tx - x);
    b.enableBody(true, x, y, true, true);
    b.dmg = dmg;
    b.ttl = (range * 1.5) / BOLT_SPEED;
    b.rotation = a;
    (b.body as Phaser.Physics.Arcade.Body).setVelocity(Math.cos(a) * BOLT_SPEED, Math.sin(a) * BOLT_SPEED);
  }

  update(dt: number): void {
    for (const b of this.list) {
      if (!b.active) continue;
      b.ttl -= dt;
      if (b.ttl <= 0) b.disableBody(true, true);
    }
  }

  clear(): void {
    for (const b of this.list) b.disableBody(true, true);
  }
}
