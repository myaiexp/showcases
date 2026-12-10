// A vignette on the main camera, as an external (screen-space) filter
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
      const vignette = this.cameras.main.filters.external.addVignette(0.5, 0.5, 0.55, 0.7);
      this.tweens.add({ targets: vignette, radius: { from: 0.3, to: 0.9 }, duration: 2500, yoyo: true, repeat: -1, ease: 'sine.inOut' });
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scene: Demo }));
  stage.say('cameras.main.filters.external.addVignette(x, y, radius, strength), radius tweened');
  return stage.dispose;
};

export default mount;
