// A displacement map drawn in code ripples the image it is applied to
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  class Demo extends Phaser.Scene {
    create() {
      // Map: smooth sine bands in the red and green channels (0.5 grey means no push).
      const map = this.textures.createCanvas('dmap', 128, 128)!;
      const c = map.getContext();
      const px = c.createImageData(128, 128);
      for (let y = 0; y < 128; y++) {
        for (let x = 0; x < 128; x++) {
          const i = (y * 128 + x) * 4;
          px.data[i] = 128 + Math.sin(y / 128 * Math.PI * 6) * 127;
          px.data[i + 1] = 128 + Math.sin(x / 128 * Math.PI * 4) * 127;
          px.data[i + 2] = 128;
          px.data[i + 3] = 255;
        }
      }
      c.putImageData(px, 0, 0);
      map.refresh();

      const sky = this.add.graphics();
      sky.fillGradientStyle(0x1b2a5c, 0x1b2a5c, 0xff8a5c, 0xff8a5c, 1).fillRect(0, 0, 800, 600);
      sky.fillStyle(0xffe27a).fillCircle(560, 330, 70);
      for (let i = 0; i < 9; i++) {
        const h = 90 + ((i * 53) % 140);
        sky.fillStyle(i % 2 ? 0x141a33 : 0x1d2547).fillRect(i * 92 - 20, 600 - h, 80, h);
        for (let w = 0; w < h - 20; w += 26) sky.fillStyle(0xffd166).fillRect(i * 92 - 8, 600 - h + 12 + w, 10, 12);
      }
      const disp = this.cameras.main.filters.internal.addDisplacement('dmap', 0.02, 0.02);
      this.tweens.add({ targets: disp, x: { from: -0.03, to: 0.03 }, duration: 1500, yoyo: true, repeat: -1, ease: 'sine.inOut' });
      this.tweens.add({ targets: disp, y: { from: 0.03, to: -0.03 }, duration: 2300, yoyo: true, repeat: -1, ease: 'sine.inOut' });
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scene: Demo }));
  stage.say("addDisplacement('dmap', x, y): x and y are tiny floats, here tweened ±0.03");
  return stage.dispose;
};

export default mount;
