// A shadow filter whose offset follows an orbiting light
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  class Demo extends Phaser.Scene {
    create() {
      const g = this.add.graphics();
      g.fillStyle(0xff6b6b).fillRoundedRect(0, 0, 160, 160, 28);
      g.fillStyle(0xffd166).fillCircle(52, 56, 26);
      g.fillStyle(0x6fd3ff).fillCircle(114, 62, 20);
      g.fillStyle(0x2b3a67).fillRect(30, 110, 100, 18);
      g.generateTexture('badge', 160, 160);
      g.destroy();
      this.add.rectangle(400, 300, 800, 600, 0xdfe6f1);
      const img = this.add.image(400, 300, 'badge').setScale(1.5).enableFilters();
      const shadow = img.filters!.internal.addShadow(0, 0, 0.1, 1, 0x000000, 8, 1);
      shadow.setPaddingOverride(-60, -60, 60, 60);
      const sun = this.add.circle(0, 0, 14, 0xffb300);
      this.events.on('update', (t: number) => {
        const a = t / 1200;
        sun.setPosition(400 + Math.cos(a) * 250, 300 + Math.sin(a) * 200);
        // The shadow falls on the side away from the sun.
        shadow.x = -Math.cos(a) * 0.04;
        shadow.y = -Math.sin(a) * 0.04;
      });
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scene: Demo }));
  stage.say('image.filters.internal.addShadow(x, y, decay, power, color, samples, intensity)');
  return stage.dispose;
};

export default mount;
