// Tint modes: setTint(color).setTintMode(Phaser.TintModes.X), one badge per mode
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const MODES: [string, Phaser.TintModes][] = [
  ['MULTIPLY', Phaser.TintModes.MULTIPLY],
  ['FILL', Phaser.TintModes.FILL],
  ['ADD', Phaser.TintModes.ADD],
  ['SCREEN', Phaser.TintModes.SCREEN],
  ['OVERLAY', Phaser.TintModes.OVERLAY],
  ['HARD_LIGHT', Phaser.TintModes.HARD_LIGHT],
];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  class Tints extends Phaser.Scene {
    private badges: Phaser.GameObjects.Image[] = [];

    create() {
      // A grey-and-white badge: it has light, mid and dark areas, so every mode shows a difference.
      const g = this.add.graphics();
      g.fillStyle(0xffffff).fillRoundedRect(0, 0, 150, 150, 26);
      g.fillStyle(0x9aa3b5).fillRect(0, 100, 150, 50);
      g.fillStyle(0x3a4256).fillCircle(75, 62, 34);
      g.fillStyle(0xffffff).fillCircle(75, 62, 14);
      g.generateTexture('badge', 150, 150);
      g.destroy();

      MODES.forEach(([name, mode], i) => {
        const x = 150 + (i % 3) * 250;
        const y = 150 + Math.floor(i / 3) * 260;
        const badge = this.add.image(x, y, 'badge').setTintMode(mode);
        this.badges.push(badge);
        this.add.text(x, y + 105, name, { fontFamily: 'ui-monospace, monospace', fontSize: '28px', color: '#e6e9ef' }).setOrigin(0.5);
      });
    }

    override update(time: number) {
      const color = Phaser.Display.Color.HSVToRGB((time / 6000) % 1, 0.85, 1).color;
      this.badges.forEach((b) => b.setTint(color));
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scene: Tints }));
  stage.say('setTint(color).setTintMode(Phaser.TintModes.…), same colour on each');
  return stage.dispose;
};

export default mount;
