// Gravity, bounce and world bounds on dynamic bodies
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Click to drop another ball.' });

  class Demo extends Phaser.Scene {
    create() {
      const g = this.add.graphics();
      g.fillStyle(0xffffff).fillCircle(20, 20, 20);
      g.fillStyle(0x000000, 0.18).fillCircle(26, 26, 10);
      g.generateTexture('ball', 40, 40);
      g.destroy();
      const colors = [0xff6b6b, 0xffd166, 0x6fd3ff, 0x9be58a, 0xc08bff];
      const drop = (x: number, y: number, i: number) => {
        const ball = this.physics.add.image(x, y, 'ball').setTint(colors[i % 5]!);
        // Bounce 1 keeps all energy, 0.2 loses most of it on every hit.
        ball.setBounce(0.2 + (i % 5) * 0.2).setCollideWorldBounds(true).setVelocityX(Phaser.Math.Between(-150, 150));
        ball.setScale(0.8 + (i % 3) * 0.3);
        return ball;
      };
      for (let i = 0; i < 10; i++) drop(80 + i * 70, 80 + (i % 3) * 40, i);
      let n = 10;
      this.input.on('pointerdown', (p: Phaser.Input.Pointer) => drop(p.x, p.y, n++));

      const ghost = stage.preview ? stage.ghost(this.game) : null;
      if (ghost) stage.every(900, () => ghost.click(Phaser.Math.Between(100, 700), 80));
    }
  }

  stage.own(new Phaser.Game({
    ...stage.config,
    physics: { default: 'arcade', arcade: { gravity: { x: 0, y: 700 }, debug: false } },
    scene: Demo,
  }));
  stage.say('physics.add.image(...).setBounce(0.2 … 1).setCollideWorldBounds(true), world gravity y: 700');
  return stage.dispose;
};

export default mount;
