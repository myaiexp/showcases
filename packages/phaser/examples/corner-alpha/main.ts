// Corner alpha: setAlpha(topLeft, topRight, bottomLeft, bottomRight) fades one image unevenly (WebGL)
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  class Fade extends Phaser.Scene {
    private plate!: Phaser.GameObjects.Image;

    create() {
      const stripes = this.add.graphics();
      for (let x = 0; x < 800; x += 80) {
        stripes.fillStyle(x % 160 ? 0x2a3a52 : 0x3d5a80).fillRect(x, 0, 80, 600);
      }
      const g = this.add.graphics();
      g.fillStyle(0xffd166).fillRoundedRect(0, 0, 200, 200, 24);
      g.fillStyle(0xef476f).fillCircle(100, 100, 56);
      g.generateTexture('plate', 200, 200);
      g.destroy();
      this.plate = this.add.image(400, 280, 'plate').setScale(2.2);
    }

    override update(time: number) {
      const a = (phase: number) => 0.5 + 0.5 * Math.sin(time / 600 + phase);
      this.plate.setAlpha(a(0), a(1.6), a(3.2), a(4.8));
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scene: Fade }));
  stage.say('setAlpha(topLeft, topRight, bottomLeft, bottomRight)');
  return stage.dispose;
};

export default mount;
