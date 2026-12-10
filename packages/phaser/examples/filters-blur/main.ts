// addBlur takes (quality, x, y, strength, color, steps): the axes blur separately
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

      const make = (x: number) => this.add.image(x, 290, 'badge').enableFilters();
      make(150).filters!.internal.addBlur(1, 6, 0, 1);
      make(400).filters!.internal.addBlur(1, 0, 6, 1);
      const both = make(650).filters!.internal.addBlur(2, 3, 3, 1);
      this.tweens.add({ targets: both, strength: { from: 0.2, to: 3 }, duration: 1800, yoyo: true, repeat: -1, ease: 'sine.inOut' });

      label(150, 440, 'x: 6, y: 0');
      label(400, 440, 'x: 0, y: 6');
      label(650, 440, 'strength tween');
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scene: Demo }));
  stage.say('filters.internal.addBlur(quality, x, y, strength, color, steps)');
  return stage.dispose;
};

export default mount;
