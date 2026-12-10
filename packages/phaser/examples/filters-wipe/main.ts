// addWipe on the camera, driven by tweening progress, alternating direction each pass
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
      const wipe = this.cameras.main.filters.external.addWipe(0.15, 0, 0);
      wipe.setRevealEffect();
      let horizontal = true;
      const run = () => {
        if (horizontal) wipe.setLeftToRight();
        else wipe.setTopToBottom();
        horizontal = !horizontal;
        wipe.progress = 0;
        this.tweens.add({ targets: wipe, progress: 1, duration: 1800, ease: 'sine.inOut', hold: 600, onComplete: run });
      };
      run();
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scene: Demo }));
  stage.say('camera.filters.external.addWipe(0.15) with setRevealEffect() and a progress tween');
  return stage.dispose;
};

export default mount;
