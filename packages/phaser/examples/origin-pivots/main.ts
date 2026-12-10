// Origin: setOrigin(x, y) moves the point an image rotates and scales around
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  class Pivots extends Phaser.Scene {
    create() {
      const g = this.add.graphics();
      g.fillStyle(0x3bb2d0).fillRoundedRect(0, 0, 160, 160, 18);
      g.fillStyle(0xffffff).fillRect(0, 0, 160, 22);
      g.fillStyle(0x0f131a).fillCircle(120, 120, 18);
      g.generateTexture('tile', 160, 160);
      g.destroy();

      const origins: [number, number][] = [
        [0, 0],
        [0.5, 0.5],
        [1, 1],
      ];
      origins.forEach(([ox, oy], i) => {
        const x = 150 + i * 250;
        const tile = this.add.image(x, 270, 'tile').setOrigin(ox, oy);
        this.add.circle(x, 270, 9, 0xff4d6d).setDepth(5);
        this.add.text(x, 440, `setOrigin(${ox}, ${oy})`, { fontFamily: 'ui-monospace, monospace', fontSize: '20px', color: '#e6e9ef' }).setOrigin(0.5);
        this.tweens.add({ targets: tile, angle: 360, duration: 4000, repeat: -1 });
        this.tweens.add({ targets: tile, scale: { from: 0.8, to: 1.25 }, duration: 1600, yoyo: true, repeat: -1, ease: 'sine.inOut' });
      });
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scene: Pivots }));
  stage.say('rotation and scale pivot on the origin; the dot is x, y');
  return stage.dispose;
};

export default mount;
