// Delayed calls: this.time.delayedCall(ms, callback) for one-shot scheduling
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  class Delayed extends Phaser.Scene {
    create() {
      const lamps = Array.from({ length: 8 }, (_, i) => this.add.circle(100 + i * 85, 260, 32, 0x2a3a52).setStrokeStyle(4, 0xffffff, 0.3));
      const clock = this.add.text(400, 420, '', { fontFamily: 'ui-monospace, monospace', fontSize: '44px', color: '#e6e9ef' }).setOrigin(0.5);
      let start = 0;
      const run = () => {
        start = this.time.now;
        lamps.forEach((lamp, i) => {
          lamp.setFillStyle(0x2a3a52);
          // Each lamp has its own one-shot timer, set to fire after (i + 1) * 350 ms.
          this.time.delayedCall((i + 1) * 350, () => {
            lamp.setFillStyle(Phaser.Display.Color.HSVToRGB(i / 8, 0.7, 1).color);
            this.tweens.add({ targets: lamp, scale: { from: 1.5, to: 1 }, duration: 250 });
          });
        });
        this.time.delayedCall(8 * 350 + 1400, run);
      };
      run();
      this.events.on('update', () => clock.setText(`${((this.time.now - start) / 1000).toFixed(1)} s`));
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scene: Delayed }));
  stage.say('this.time.delayedCall((i + 1) * 350, () => lamp.on())');
  return stage.dispose;
};

export default mount;
