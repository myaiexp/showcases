// Two groups on different collision categories: same-colour balls bounce, cross-colour pass through
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  class Demo extends Phaser.Scene {
    create() {
      const g = this.add.graphics();
      g.fillStyle(0xffffff).fillCircle(20, 20, 20);
      g.fillStyle(0x000000, 0.18).fillCircle(26, 26, 10);
      g.generateTexture('ball', 40, 40);
      g.destroy();
      const RED = this.physics.nextCategory();
      const BLUE = this.physics.nextCategory();
      const make = (color: number, category: number, count: number) => {
        const group = this.physics.add.group({ allowGravity: false, bounceX: 1, bounceY: 1, collideWorldBounds: true });
        for (let i = 0; i < count; i++) {
          const b = group.create(Phaser.Math.Between(60, 740), Phaser.Math.Between(60, 540), 'ball') as Phaser.Physics.Arcade.Image;
          b.setTint(color).setScale(0.9).setCircle(20).setVelocity(Phaser.Math.Between(-220, 220), Phaser.Math.Between(-220, 220));
        }
        // Each group is its own category and collides only with itself.
        group.setCollisionCategory(category);
        group.setCollidesWith([category]);
        this.physics.add.collider(group, group);
        return group;
      };
      make(0xff6b6b, RED, 14);
      make(0x6fd3ff, BLUE, 14);
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, physics: { default: 'arcade', arcade: { debug: false } }, scene: Demo }));
  stage.say('const RED = physics.nextCategory(); group.setCollisionCategory(RED); group.setCollidesWith([RED])');
  return stage.dispose;
};

export default mount;
