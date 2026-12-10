// generateTexture: draw shapes once into a texture key, then use it on many images
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  class Bake extends Phaser.Scene {
    create() {
      const g = this.add.graphics();
      g.fillStyle(0xffffff).fillRoundedRect(0, 0, 64, 64, 14);
      g.lineStyle(4, 0x0f131a).strokeRoundedRect(4, 4, 56, 56, 10);
      g.fillStyle(0x0f131a).fillCircle(32, 32, 10);
      g.generateTexture('gem', 64, 64);
      g.destroy();

      const label = this.add.text(400, 560, `textures.exists('gem') = ${this.textures.exists('gem')}`, { fontFamily: 'ui-monospace, monospace', fontSize: '28px', color: '#e6e9ef' }).setOrigin(0.5);
      label.setDepth(10);
      for (let i = 0; i < 70; i++) {
        const gem = this.add.image(Phaser.Math.Between(40, 760), Phaser.Math.Between(40, 520), 'gem');
        gem.setTint(Phaser.Display.Color.HSVToRGB(Math.random(), 0.7, 1).color).setScale(Phaser.Math.FloatBetween(0.4, 1)).setAngle(Phaser.Math.Between(0, 359));
        this.tweens.add({ targets: gem, angle: gem.angle + 360, y: gem.y + Phaser.Math.Between(-60, 60), duration: Phaser.Math.Between(2500, 5000), yoyo: true, repeat: -1, ease: 'sine.inOut' });
      }
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scene: Bake }));
  stage.say('graphics.generateTexture("gem", 64, 64) then add.image(x, y, "gem") x 70');
  return stage.dispose;
};

export default mount;
