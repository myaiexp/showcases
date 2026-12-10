// The six v4 tint modes applied to the same image and tint colour
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  class Demo extends Phaser.Scene {
    create() {
      const g = this.add.graphics();
      g.fillStyle(0x3b82f6).fillRoundedRect(0, 0, 160, 160, 24);
      g.fillStyle(0xf8fafc).fillCircle(60, 64, 30);
      g.fillStyle(0x16a34a).fillCircle(112, 104, 34);
      g.fillStyle(0x111827).fillRect(24, 120, 70, 14);
      g.generateTexture('card', 160, 160);
      g.destroy();

      const modes: [string, Phaser.TintModes][] = [
        ['MULTIPLY', Phaser.TintModes.MULTIPLY],
        ['FILL', Phaser.TintModes.FILL],
        ['ADD', Phaser.TintModes.ADD],
        ['SCREEN', Phaser.TintModes.SCREEN],
        ['OVERLAY', Phaser.TintModes.OVERLAY],
        ['HARD_LIGHT', Phaser.TintModes.HARD_LIGHT],
      ];
      const label = (x: number, y: number, s: string) =>
        this.add.text(x, y, s, { fontFamily: 'monospace', fontSize: '20px', color: '#9aa4b2' }).setOrigin(0.5);
      modes.forEach(([name, mode], i) => {
        const x = 150 + (i % 3) * 250;
        const y = 150 + Math.floor(i / 3) * 280;
        const img = this.add.image(x, y, 'card').setTint(0xff9a3c).setTintMode(mode);
        label(x, y + 110, name);
        this.tweens.add({ targets: img, angle: { from: -4, to: 4 }, duration: 1400 + i * 150, yoyo: true, repeat: -1, ease: 'sine.inOut' });
      });
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scene: Demo }));
  stage.say('image.setTint(0xff9a3c).setTintMode(Phaser.TintModes.OVERLAY) and friends');
  return stage.dispose;
};

export default mount;
