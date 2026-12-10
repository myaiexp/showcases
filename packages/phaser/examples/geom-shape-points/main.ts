// Geom shape sampling: getPoints(quantity) on the edge, getRandomPoint() inside, getPoint(t) along the perimeter
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  class Points extends Phaser.Scene {
    private gfx!: Phaser.GameObjects.Graphics;
    private randoms: Phaser.Math.Vector2[][] = [[], [], [], []];
    create() {
      this.gfx = this.add.graphics();
      ['Circle', 'Rectangle', 'Triangle', 'Ellipse'].forEach((n, i) => this.add.text(200 + (i % 2) * 400, 275 + Math.floor(i / 2) * 270, `Geom.${n}`, { fontFamily: 'ui-monospace, monospace', fontSize: '22px', color: '#9aa6bd' }).setOrigin(0.5));
      // New random interior points every 150 ms; older ones are dropped.
      this.time.addEvent({ delay: 150, loop: true, callback: () => this.sample() });
    }
    private shapes() {
      return [
        new Phaser.Geom.Circle(200, 140, 100),
        new Phaser.Geom.Rectangle(500, 50, 200, 180),
        new Phaser.Geom.Triangle(200, 310, 110, 480, 300, 480),
        new Phaser.Geom.Ellipse(600, 400, 240, 150),
      ];
    }
    private sample() {
      this.shapes().forEach((s, i) => {
        const list = this.randoms[i]!;
        list.push(s.getRandomPoint());
        if (list.length > 25) list.shift();
      });
    }
    override update(time: number) {
      const n = 8 + Math.round((Math.sin(time / 1200) + 1) * 12);
      const g = this.gfx.clear();
      this.shapes().forEach((s, i) => {
        g.fillStyle(0xef476f, 0.8);
        this.randoms[i]!.forEach((p) => g.fillCircle(p.x, p.y, 4));
        g.fillStyle(0xffd166);
        s.getPoints(n).forEach((p) => g.fillCircle(p.x, p.y, 7));
        // getPoint(t) walks once around the perimeter.
        const p = s.getPoint((time / 4000) % 1);
        g.fillStyle(0xffffff).fillCircle(p.x, p.y, 10);
      });
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scene: Points }));
  stage.say('shape.getPoints(n) on the edge (gold), getRandomPoint() inside (red), getPoint(t) (white)');
  return stage.dispose;
};

export default mount;
