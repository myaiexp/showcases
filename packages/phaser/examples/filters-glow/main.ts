// addGlow on two images: a pulsing halo, and the same halo with knockout so only the outline remains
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

      // Filters are opt-in on game objects (cameras have them already).
      const a = this.add.image(230, 290, 'badge').setScale(1.3).enableFilters();
      const glow = a.filters!.internal.addGlow(0xffe27a, 4, 0, 1);
      glow.setPaddingOverride(-40, -40, 40, 40); // room for the halo outside the image
      this.tweens.add({ targets: glow, outerStrength: { from: 2, to: 14 }, duration: 1200, yoyo: true, repeat: -1, ease: 'sine.inOut' });

      const b = this.add.image(570, 290, 'badge').setScale(1.3).enableFilters();
      b.filters!.internal.addGlow(0x7fe8ff, 10, 0, 1, true).setPaddingOverride(-40, -40, 40, 40);

      label(230, 480, 'outerStrength tween');
      label(570, 480, 'knockout: true');
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scene: Demo }));
  stage.say('image.enableFilters(); image.filters.internal.addGlow(color, outerStrength, innerStrength, scale, knockout)');
  return stage.dispose;
};

export default mount;
