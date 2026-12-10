// Crop: setCrop(x, y, width, height) reveals part of a texture, animated by tweens
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  class Crops extends Phaser.Scene {
    create() {
      const g = this.add.graphics();
      g.fillStyle(0x06d6a0).fillRect(0, 0, 360, 56);
      g.fillStyle(0x04a37b).fillRect(0, 28, 360, 28);
      g.generateTexture('bar', 360, 56);
      g.clear();
      g.fillStyle(0xef476f).fillRect(0, 0, 56, 300);
      g.fillStyle(0xb5304f).fillRect(28, 0, 28, 300);
      g.generateTexture('tube', 56, 300);
      g.clear();
      for (let i = 0; i < 12; i++) g.fillStyle(Phaser.Display.Color.HSVToRGB(i / 12, 0.7, 0.95).color).fillRect(i * 20, 0, 20, 240);
      g.fillStyle(0xffffff).fillCircle(120, 120, 70);
      g.generateTexture('art', 240, 240);
      g.destroy();

      const bar = this.add.image(60, 100, 'bar').setOrigin(0, 0.5);
      this.add.rectangle(60, 100, 360, 56).setOrigin(0, 0.5).setStrokeStyle(3, 0xffffff, 0.5);
      const tube = this.add.image(560, 560, 'tube').setOrigin(0.5, 1);
      this.add.rectangle(560, 560, 56, 300).setOrigin(0.5, 1).setStrokeStyle(3, 0xffffff, 0.5);
      const art = this.add.image(60, 450, 'art').setOrigin(0, 1);

      const p = { v: 0 };
      this.tweens.add({
        targets: p,
        v: 1,
        duration: 2600,
        yoyo: true,
        repeat: -1,
        ease: 'sine.inOut',
        onUpdate: () => {
          bar.setCrop(0, 0, 360 * p.v, 56);
          // The crop rectangle is in texture pixels from the top-left, so a rising bar crops from the bottom up.
          tube.setCrop(0, 300 * (1 - p.v), 56, 300 * p.v);
          art.setCrop(120 - 110 * p.v, 120 - 110 * p.v, 220 * p.v, 220 * p.v);
        },
      });
      this.add.text(240, 160, 'setCrop(0, 0, w, h)', { fontFamily: 'ui-monospace, monospace', fontSize: '24px', color: '#e6e9ef' }).setOrigin(0.5);
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scene: Crops }));
  stage.say('setCrop(x, y, width, height) in texture pixels');
  return stage.dispose;
};

export default mount;
