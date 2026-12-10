// Custom bloom: threshold the bright pixels, blur them, add them back on top of the image
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  class Demo extends Phaser.Scene {
    create() {
      const g = this.add.graphics();
      g.fillStyle(0xffffff, 1).fillCircle(24, 24, 24);
      g.generateTexture('light', 48, 48);
      g.destroy();

      const colors = [0xff6b6b, 0xffd166, 0x6fd3ff, 0x9be58a, 0xc08bff];
      const lights = colors.map((c, i) => this.add.image(120 + i * 140, 300, 'light').setTint(c));
      this.add.rectangle(400, 520, 800, 160, 0x1a2036);

      const pf = this.cameras.main.filters.internal.addParallelFilters();
      pf.top.addThreshold(0.5, 1);
      pf.top.addBlur(2, 6, 6, 1.5);
      pf.blend.blendMode = Phaser.BlendModes.ADD;
      pf.blend.amount = 0.9;

      this.events.on('update', (t: number) => {
        lights.forEach((l, i) => l.setY(300 + Math.sin(t / 600 + i) * 90));
      });
      this.tweens.add({ targets: pf.blend, amount: { from: 0.2, to: 1.2 }, duration: 2000, yoyo: true, repeat: -1 });
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scene: Demo }));
  stage.say('addParallelFilters(): top.addThreshold + top.addBlur, blend ADD with a tweened amount');
  return stage.dispose;
};

export default mount;
