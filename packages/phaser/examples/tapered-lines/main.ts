// Line shapes: add.line(x, y, x1, y1, x2, y2, color) and setLineWidth(startWidth, endWidth) tapering
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  class Lines extends Phaser.Scene {
    private lines: Phaser.GameObjects.Line[] = [];
    create() {
      for (let i = 0; i < 9; i++) {
        const line = this.add.line(400, 300, 0, 0, 260, 0, Phaser.Display.Color.HSVToRGB(i / 9, 0.7, 1).color);
        line.setOrigin(0, 0.5);
        this.lines.push(line);
      }
    }
    override update(time: number) {
      const t = time / 1000;
      this.lines.forEach((line, i) => {
        line.setRotation((i / 9) * Math.PI * 2 + t * 0.6);
        // Start wide, end thin: the second argument only works in WebGL.
        line.setLineWidth(4 + (Math.sin(t * 2 + i) + 1) * 14, 1);
      });
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scene: Lines }));
  stage.say('line.setLineWidth(startWidth, endWidth) tapers a Line shape');
  return stage.dispose;
};

export default mount;
