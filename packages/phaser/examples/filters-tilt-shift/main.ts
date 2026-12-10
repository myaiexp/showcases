// Tilt shift on the camera: the miniature-photo look
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  class Demo extends Phaser.Scene {
    create() {
      const sky = this.add.graphics();
      sky.fillGradientStyle(0x1b2a5c, 0x1b2a5c, 0xff8a5c, 0xff8a5c, 1).fillRect(0, 0, 800, 600);
      sky.fillStyle(0xffe27a).fillCircle(560, 330, 70);
      for (let i = 0; i < 9; i++) {
        const h = 90 + ((i * 53) % 140);
        sky.fillStyle(i % 2 ? 0x141a33 : 0x1d2547).fillRect(i * 92 - 20, 600 - h, 80, h);
        for (let w = 0; w < h - 20; w += 26) sky.fillStyle(0xffd166).fillRect(i * 92 - 8, 600 - h + 12 + w, 10, 12);
      }
      const cars = [0, 1, 2].map((i) => this.add.rectangle(i * 300, 400, 40, 18, [0xff6b6b, 0x6fd3ff, 0xffd166][i]));
      this.events.on('update', (t: number) => cars.forEach((c, i) => c.setX(((t / 6 + i * 300) % 900) - 50)));
      this.cameras.main.filters.internal.addTiltShift(0.4, 1, 0.2, 1, 1, 1);
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scene: Demo }));
  stage.say('camera.filters.internal.addTiltShift(radius, amount, contrast, blurX, blurY, strength)');
  return stage.dispose;
};

export default mount;
