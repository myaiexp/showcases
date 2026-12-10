// A GradientMap filter turns brightness into colour along a ramp, and is switched on and off with active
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
      const map = this.cameras.main.filters.internal.addGradientMap({
        ramp: [
          { colorStart: 0x0b0221, colorEnd: 0x7a1fa2, size: 0.33 },
          { colorStart: 0x7a1fa2, colorEnd: 0xff7a1a, size: 0.34 },
          { colorStart: 0xff7a1a, colorEnd: 0xfff3a0, size: 0.33 },
        ],
      });
      this.time.addEvent({ delay: 1800, loop: true, callback: () => map.setActive(!map.active) });
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scene: Demo }));
  stage.say('camera.filters.internal.addGradientMap({ ramp: [bands] }), toggled with setActive()');
  return stage.dispose;
};

export default mount;
