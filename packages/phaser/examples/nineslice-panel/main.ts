// NineSlice: this.add.nineslice keeps corners crisp while setSize stretches the middle
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  class Panels extends Phaser.Scene {
    create() {
      // 48 x 48 bordered square: a 14 px frame with a notch in each corner.
      const g = this.add.graphics();
      g.fillStyle(0x7dd3fc).fillRoundedRect(0, 0, 48, 48, 10);
      g.fillStyle(0x16202e).fillRoundedRect(8, 8, 32, 32, 4);
      g.fillStyle(0xffd166).fillCircle(8, 8, 5).fillCircle(40, 8, 5).fillCircle(8, 40, 5).fillCircle(40, 40, 5);
      g.generateTexture('frame', 48, 48);
      g.destroy();

      const stretched = this.add.image(210, 290, 'frame');
      // nineslice(x, y, texture, frame, width, height, leftWidth, rightWidth, topHeight, bottomHeight)
      const sliced = this.add.nineslice(590, 290, 'frame', undefined, 48, 48, 14, 14, 14, 14);
      this.add.text(210, 520, 'image.setDisplaySize', { fontFamily: 'ui-monospace, monospace', fontSize: '26px', color: '#e6e9ef' }).setOrigin(0.5);
      this.add.text(590, 520, 'nineslice.setSize', { fontFamily: 'ui-monospace, monospace', fontSize: '26px', color: '#e6e9ef' }).setOrigin(0.5);

      const size = { w: 120, h: 120 };
      this.tweens.add({
        targets: size,
        w: 330,
        h: 230,
        duration: 2200,
        yoyo: true,
        repeat: -1,
        ease: 'sine.inOut',
        onUpdate: () => {
          stretched.setDisplaySize(size.w, size.h);
          sliced.setSize(size.w, size.h);
        },
      });
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scene: Panels }));
  stage.say('same texture, same size: the nine-slice keeps its corners round');
  return stage.dispose;
};

export default mount;
