// A stack of Matter images and a pointer constraint to throw them around
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Drag a box with the pointer and throw it at the stack.' });

  class Demo extends Phaser.Scene {
    create() {
      const g = this.add.graphics();
      g.fillStyle(0xffffff).fillRoundedRect(0, 0, 48, 48, 6);
      g.fillStyle(0x000000, 0.15).fillRect(6, 6, 36, 36);
      g.generateTexture('box', 48, 48);
      g.destroy();
      // Columns by rows, with 4px gaps between the boxes.
      const stack = this.matter.add.imageStack('box', '__BASE', 430, 330, 7, 6, 4, 4);
      stack.bodies.forEach((b, i) => (b.gameObject as Phaser.GameObjects.Image | null)?.setTint([0xff6b6b, 0xffd166, 0x6fd3ff, 0x9be58a][i % 4]!));
      this.matter.add.mouseSpring({ stiffness: 0.2, damping: 0.1 });

      if (stage.preview) {
        const ghost = stage.ghost(this.game);
        stage.play(async () => {
          for (;;) {
            await stage.wait(800);
            const ball = this.matter.add.image(60, 500, 'box').setTint(0xffffff).setScale(1.2);
            ball.setMass(15);
            await ghost.drag({ x: 60, y: 500 }, { x: 330, y: 420 }, 500);
            await stage.wait(2200);
            ball.destroy();
          }
        });
      }
    }
  }

  stage.own(new Phaser.Game({
    ...stage.config,
    physics: { default: 'matter', matter: { gravity: { x: 0, y: 1 }, setBounds: true, debug: false } },
    scene: Demo,
  }));
  stage.say('matter.add.imageStack(key, frame, x, y, cols, rows, gapX, gapY); matter.add.mouseSpring()');
  return stage.dispose;
};

export default mount;
