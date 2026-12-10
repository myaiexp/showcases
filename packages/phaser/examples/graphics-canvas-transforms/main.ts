// Canvas transforms: save / translateCanvas / rotateCanvas / scaleCanvas / restore around plain fillRect calls
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  class Spiral extends Phaser.Scene {
    private gfx!: Phaser.GameObjects.Graphics;
    create() {
      this.gfx = this.add.graphics();
    }
    override update(time: number) {
      const t = time / 1000;
      const g = this.gfx.clear();
      g.save();
      g.translateCanvas(400, 290);
      for (let i = 0; i < 28; i++) {
        // Each pass rotates and shrinks the space the next square is drawn in.
        g.rotateCanvas(0.22 + Math.sin(t * 0.5) * 0.08);
        g.scaleCanvas(0.93, 0.93);
        g.fillStyle(Phaser.Display.Color.HSVToRGB((i / 28 + t * 0.1) % 1, 0.7, 1).color, 0.9);
        g.fillRect(-140, -140, 280, 280);
        g.lineStyle(2, 0x0f131a).strokeRect(-140, -140, 280, 280);
      }
      g.restore();
      // After restore() the transform is back to normal: this circle is at the true screen position.
      g.fillStyle(0xffffff).fillCircle(60, 60, 14);
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scene: Spiral }));
  stage.say('save(); translateCanvas; rotateCanvas + scaleCanvas per square; restore()');
  return stage.dispose;
};

export default mount;
