// Pixelate vs Blocky vs Quantize on the same image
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
      const label = (x: number, y: number, s: string) =>
        this.add.text(x, y, s, { fontFamily: 'monospace', fontSize: '20px', color: '#9aa4b2' }).setOrigin(0.5);

      const make = (x: number) => this.add.image(x, 280, 'badge').setScale(1.3).enableFilters();
      const a = make(150);
      const pix = a.filters!.internal.addPixelate(8);
      this.tweens.add({ targets: pix, amount: { from: 2, to: 20 }, duration: 2000, yoyo: true, repeat: -1 });
      make(400).filters!.internal.addBlocky({ size: 12 });
      make(650).filters!.internal.addQuantize({ steps: [3, 3, 3, 1] });

      label(150, 450, 'addPixelate');
      label(400, 450, 'addBlocky');
      label(650, 450, 'addQuantize');
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scene: Demo }));
  stage.say('addPixelate(amount), addBlocky({ size }), addQuantize({ steps })');
  return stage.dispose;
};

export default mount;
