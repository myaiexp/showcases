// Retro font: draw a character grid to a canvas texture, RetroFont.Parse it, then use add.bitmapText
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { makeRetroFont } from './retro-font.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  class Retro extends Phaser.Scene {
    create() {
      makeRetroFont(this, 'retro');
      const title = this.add.bitmapText(400, 150, 'retro', 'RETRO FONT', 64).setOrigin(0.5).setTint(0xffd166).setDropShadow(4, 4, 0x000000, 0.8);
      const body = this.add
        .bitmapText(400, 330, 'retro', 'Made from a grid\nof 16 by 16 cells\ndrawn on a canvas.', 32)
        .setOrigin(0.5)
        .setCenterAlign()
        .setTint(0x9be7ff);
      const score = this.add.bitmapText(400, 500, 'retro', 'SCORE 000000', 40).setOrigin(0.5).setTint(0x7dffb0);

      this.tweens.add({ targets: title, fontSize: { from: 56, to: 76 }, duration: 900, yoyo: true, repeat: -1, ease: 'sine.inOut' });
      let n = 0;
      this.time.addEvent({
        delay: 80,
        loop: true,
        callback: () => {
          n += 137;
          score.setText(`SCORE ${String(n).padStart(6, '0')}`);
        },
      });
      body.setLineSpacing(8);
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, pixelArt: true, scene: Retro }));
  stage.say('RetroFont.Parse(scene, config) -> cache.bitmapFont -> add.bitmapText');
  return stage.dispose;
};

export default mount;
