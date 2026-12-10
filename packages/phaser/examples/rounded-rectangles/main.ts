// Rounded rectangles: a single radius, per-corner radii and concave (negative) corners
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  class Rounded extends Phaser.Scene {
    private gfx!: Phaser.GameObjects.Graphics;
    create() {
      this.gfx = this.add.graphics();
      const f = { fontFamily: 'ui-monospace, monospace', fontSize: '22px', color: '#e6e9ef' };
      this.add.text(150, 270, 'radius: n', f).setOrigin(0.5);
      this.add.text(400, 270, '{ tl, tr, bl, br }', f).setOrigin(0.5);
      this.add.text(650, 270, 'negative: concave', f).setOrigin(0.5);
    }
    override update(time: number) {
      const k = (Math.sin(time / 800) + 1) / 2;
      const g = this.gfx.clear();
      g.fillStyle(0x118ab2).fillRoundedRect(40, 70, 220, 170, 5 + k * 80);
      g.fillStyle(0xef476f).fillRoundedRect(290, 70, 220, 170, { tl: k * 80, tr: 5, bl: 5, br: k * 80 });
      g.fillStyle(0x06d6a0).fillRoundedRect(540, 70, 220, 170, { tl: -k * 60, tr: -k * 60, bl: -k * 60, br: -k * 60 });
      // The same call strokes, here with a different width and uneven corners.
      g.lineStyle(8, 0xffd166).strokeRoundedRect(120, 330, 560, 190, { tl: 70 * k, tr: 10, bl: 10, br: 70 * (1 - k) });
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scene: Rounded }));
  stage.say('fillRoundedRect(x, y, w, h, radius | { tl, tr, bl, br })');
  return stage.dispose;
};

export default mount;
