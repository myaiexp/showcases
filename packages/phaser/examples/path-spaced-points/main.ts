// Sampling a path: getSpacedPoints(n), getTangent(t), getLength(), getBounds()
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  class Spaced extends Phaser.Scene {
    private path!: Phaser.Curves.Path;
    private gfx!: Phaser.GameObjects.Graphics;
    private label!: Phaser.GameObjects.Text;
    create() {
      this.path = this.add.path(60, 330);
      this.path.cubicBezierTo(300, 330, 140, 100, 300, 120);
      this.path.cubicBezierTo(560, 340, 400, 520, 560, 420);
      this.path.splineTo([new Phaser.Math.Vector2(660, 200), new Phaser.Math.Vector2(740, 330)]);
      this.gfx = this.add.graphics();
      this.label = this.add.text(400, 540, '', { fontFamily: 'ui-monospace, monospace', fontSize: '22px', color: '#ffd166' }).setOrigin(0.5);
    }
    override update(time: number) {
      const n = 6 + Math.round((Math.sin(time / 1800) + 1) * 20);
      const g = this.gfx.clear();
      g.lineStyle(3, 0x3d5a80);
      this.path.draw(g, 64);
      // The typings say Vector2; at runtime getBounds returns a Rectangle.
      const b = this.path.getBounds() as unknown as Phaser.Geom.Rectangle;
      g.lineStyle(2, 0x06d6a0, 0.6).strokeRect(b.x, b.y, b.width, b.height);
      const pts = this.path.getSpacedPoints(n);
      pts.forEach((p, i) => {
        // getTangent takes t in 0..1 along the whole path.
        const tan = this.path.getTangent(i / (pts.length - 1));
        g.fillStyle(0xffd166).fillCircle(p.x, p.y, 7);
        g.lineStyle(3, 0xef476f).lineBetween(p.x, p.y, p.x + tan.x * 26, p.y + tan.y * 26);
      });
      this.label.setText(`getSpacedPoints(${n})  length ${this.path.getLength().toFixed(0)} px  bounds ${b.width.toFixed(0)} x ${b.height.toFixed(0)}`);
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scene: Spaced }));
  stage.say('path.getSpacedPoints(n), path.getTangent(t), path.getBounds()');
  return stage.dispose;
};

export default mount;
