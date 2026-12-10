// Circle bodies with different masses colliding in a zero-gravity box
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
      const group = this.physics.add.group({ bounceX: 1, bounceY: 1, collideWorldBounds: true, allowGravity: false });
      const masses = [1, 1, 1, 1, 1, 1, 1, 1, 5, 5, 20];
      masses.forEach((mass, i) => {
        const scale = 0.5 + Math.sqrt(mass) * 0.35;
        const b = group.create(80 + (i % 6) * 120, 100 + Math.floor(i / 6) * 220, 'ball') as Phaser.Physics.Arcade.Image;
        b.setScale(scale).setCircle(20).setMass(mass).setTint(mass > 10 ? 0xff6b6b : mass > 2 ? 0xffd166 : 0x6fd3ff);
        b.setVelocity(Phaser.Math.Between(-200, 200), Phaser.Math.Between(-200, 200));
      });
      this.physics.add.collider(group, group);
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, physics: { default: 'arcade', arcade: { debug: false } }, scene: Demo }));
  stage.say('ball.setCircle(20).setMass(1 | 5 | 20): size shows the mass, momentum is exchanged on every hit');
  return stage.dispose;
};

export default mount;
