// Phaser.Actions.ShiftPosition(items, x, y): a snake; Spread fades and shrinks the body
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  class Snake extends Phaser.Scene {
    private body: Phaser.GameObjects.Arc[] = [];
    private frame = 0;
    create() {
      this.body = Array.from({ length: 40 }, (_, i) => this.add.circle(400, 300, 15, Phaser.Display.Color.HSVToRGB(i / 60, 0.7, 1).color).setDepth(100 - i));
      Phaser.Actions.Spread(this.body, 'scale', 1, 0.25);
      Phaser.Actions.Spread(this.body, 'alpha', 1, 0.3);
    }
    override update(time: number) {
      // One shift per frame: each segment sits where its neighbour was a frame ago.
      this.frame++;
      const t = (time / 1000) * 0.8;
      Phaser.Actions.ShiftPosition(this.body, 400 + Math.sin(t * 1.3) * 300, 280 + Math.sin(t * 2.1) * 210);
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scene: Snake }));
  stage.say('Phaser.Actions.ShiftPosition(items, x, y) + Spread(items, "scale", 1, 0.25)');
  return stage.dispose;
};

export default mount;
