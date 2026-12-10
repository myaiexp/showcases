// Shape game objects: add.circle / arc / ellipse / rectangle / star / polygon / triangle, styled with setFillStyle and setStrokeStyle
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  class Shapes extends Phaser.Scene {
    create() {
      const cell = (i: number) => ({ x: 140 + (i % 3) * 260, y: 150 + Math.floor(i / 3) * 270 });
      const shapes: [string, Phaser.GameObjects.Shape][] = [
        ['circle', this.add.circle(0, 0, 60, 0xef476f)],
        ['arc (degrees)', this.add.arc(0, 0, 60, 30, 330, false, 0xffd166)],
        ['ellipse', this.add.ellipse(0, 0, 150, 90, 0x06d6a0)],
        ['rectangle', this.add.rectangle(0, 0, 120, 100, 0x118ab2)],
        ['star', this.add.star(0, 0, 6, 28, 64, 0x8338ec)],
        ['polygon', this.add.polygon(0, 0, [0, -64, 56, -20, 36, 50, -36, 50, -56, -20], 0xff9f1c)],
      ];
      shapes.forEach(([name, shape], i) => {
        const { x, y } = cell(i);
        shape.setPosition(x, y).setStrokeStyle(5, 0xffffff, 0.9);
        this.add.text(x, y + 100, name, { fontFamily: 'ui-monospace, monospace', fontSize: '24px', color: '#e6e9ef' }).setOrigin(0.5);
        this.tweens.add({ targets: shape, angle: i % 2 ? -360 : 360, duration: 5000 + i * 600, repeat: -1 });
        this.tweens.add({ targets: shape, scale: 0.75, duration: 1200 + i * 150, yoyo: true, repeat: -1, ease: 'sine.inOut' });
      });
      // Restyle on a timer: shape.setFillStyle(color, alpha) and shape.setStrokeStyle(width, color).
      this.time.addEvent({
        delay: 700,
        loop: true,
        callback: () => {
          const s = Phaser.Utils.Array.GetRandom(shapes)[1];
          s.setFillStyle(Phaser.Display.Color.RandomRGB(80, 255).color, Phaser.Math.FloatBetween(0.5, 1));
          s.setStrokeStyle(Phaser.Math.Between(2, 10), 0xffffff);
        },
      });
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scene: Shapes }));
  stage.say('add.circle, arc, ellipse, rectangle, star, polygon: shapes are game objects');
  return stage.dispose;
};

export default mount;
