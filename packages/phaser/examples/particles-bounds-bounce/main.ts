// Particles bounce off the walls of a bounds rectangle
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  class Demo extends Phaser.Scene {
    create() {
      const g = this.add.graphics();
      g.fillStyle(0xffffff, 0.3).fillCircle(12, 12, 12);
      g.fillStyle(0xffffff, 1).fillCircle(12, 12, 6);
      g.generateTexture('ball', 24, 24);
      g.destroy();

      const box = { x: 120, y: 90, width: 560, height: 400 };
      this.add.rectangle(box.x + box.width / 2, box.y + box.height / 2, box.width, box.height).setStrokeStyle(3, 0x4a6cff);

      this.add.particles(400, 290, 'ball', {
        frequency: 150,
        lifespan: 9000,
        speed: { min: 150, max: 380 },
        gravityY: 120,
        bounce: 0.9,
        color: [0xff6b6b, 0xffd166, 0x6fd3ff],
        bounds: box,
        collideLeft: true,
        collideRight: true,
        collideTop: true,
        collideBottom: true,
        maxAliveParticles: 40,
      });
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scene: Demo }));
  stage.say('bounds { x, y, width, height } with bounce: 0.9 and collideLeft/Right/Top/Bottom');
  return stage.dispose;
};

export default mount;
