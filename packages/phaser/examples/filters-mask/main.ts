// Masks are filters in v4: a circle moves over a big image and decides which pixels show
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  class Demo extends Phaser.Scene {
    create() {
      const g = this.add.graphics();
      for (let i = 0; i < 16; i++) {
        g.fillStyle(i % 2 ? 0x3b82f6 : 0xf97316).fillRect(i * 25, 0, 25, 300);
      }
      g.generateTexture('stripes', 400, 300);
      g.destroy();

      const left = this.add.image(220, 300, 'stripes').enableFilters();
      const right = this.add.image(580, 300, 'stripes').enableFilters();

      // The mask source is any game object; its alpha decides visibility.
      const shapeA = this.make.graphics({}, false).fillStyle(0xffffff).fillCircle(0, 0, 90);
      const shapeB = this.make.graphics({}, false).fillStyle(0xffffff).fillCircle(0, 0, 90);
      left.filters!.internal.addMask(shapeA);
      const hole = right.filters!.internal.addMask(shapeB);
      hole.invert = true;

      this.events.on('update', (t: number) => {
        // Internal masks use the object's local space, centred on the image.
        shapeA.setPosition(200 + Math.cos(t / 700) * 90, 150 + Math.sin(t / 900) * 60);
        shapeB.setPosition(200 + Math.cos(t / 700) * 90, 150 + Math.sin(t / 900) * 60);
      });
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scene: Demo }));
  stage.say('image.filters.internal.addMask(gameObject), then mask.invert = true for the cut-out');
  return stage.dispose;
};

export default mount;
