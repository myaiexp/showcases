// CaptureFrame: everything below it in the display list becomes a texture that another image can show
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  class Demo extends Phaser.Scene {
    create() {
      // CaptureFrame needs the camera to render into a framebuffer.
      this.cameras.main.setForceComposite(true);

      this.add.rectangle(400, 300, 800, 600, 0x1b2a5c);
      const dots = [0xff6b6b, 0xffd166, 0x6fd3ff, 0x9be58a].map((c, i) => this.add.circle(0, 300, 34, c).setData('i', i));
      this.events.on('update', (t: number) => {
        dots.forEach((d) => {
          const i = d.getData('i') as number;
          d.setPosition(400 + Math.cos(t / 800 + i * 1.6) * 260, 300 + Math.sin(t / 600 + i * 1.6) * 180);
        });
      });

      // Everything above this line is in the capture; the picture-in-picture below is not.
      this.add.captureFrame('snap');
      const pip = this.add.image(610, 460, 'snap').setScale(0.35);
      pip.enableFilters();
      pip.filters!.internal.addColorMatrix().colorMatrix.negative();
      this.add.rectangle(610, 460, 280, 210).setStrokeStyle(4, 0xffffff);
      this.add.text(610, 340, 'negative copy of the frame', { fontFamily: 'monospace', fontSize: '16px', color: '#fff' }).setOrigin(0.5);
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scene: Demo }));
  stage.say("this.add.captureFrame('snap') then an image using the 'snap' texture, with a filter");
  return stage.dispose;
};

export default mount;
