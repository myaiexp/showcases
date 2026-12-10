// CubicBezier: move p1 and p2 (Vector2), updateArcLengths(), then sample with getDistancePoints and getTangentAt
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  class Bezier extends Phaser.Scene {
    private curve!: Phaser.Curves.CubicBezier;
    private gfx!: Phaser.GameObjects.Graphics;
    create() {
      const v = (x: number, y: number) => new Phaser.Math.Vector2(x, y);
      this.curve = new Phaser.Curves.CubicBezier(v(100, 460), v(250, 100), v(550, 100), v(700, 460));
      this.gfx = this.add.graphics();
    }
    override update(time: number) {
      const t = time / 1000;
      const c = this.curve;
      c.p1.set(250 + Math.cos(t) * 120, 220 + Math.sin(t * 1.3) * 160);
      c.p2.set(550 + Math.cos(t * 0.8 + 2) * 120, 220 + Math.sin(t * 1.1 + 1) * 160);
      // The arc length table is cached: refresh it after moving points so the spacing stays even.
      c.updateArcLengths();

      const g = this.gfx.clear();
      g.lineStyle(2, 0x6b7a90).lineBetween(c.p0.x, c.p0.y, c.p1.x, c.p1.y).lineBetween(c.p3.x, c.p3.y, c.p2.x, c.p2.y);
      g.lineStyle(6, 0x7dd3fc);
      c.draw(g, 64);
      c.getDistancePoints(40).forEach((p) => g.fillStyle(0xffd166).fillCircle(p.x, p.y, 5));
      [c.p0, c.p1, c.p2, c.p3].forEach((p, i) => g.fillStyle(i === 0 || i === 3 ? 0xffffff : 0xef476f).fillCircle(p.x, p.y, 12));
      const u = (Math.sin(t * 1.2) + 1) / 2;
      const pos = c.getPointAt(u);
      const tan = c.getTangentAt(u);
      g.lineStyle(5, 0x06d6a0).lineBetween(pos.x, pos.y, pos.x + tan.x * 60, pos.y + tan.y * 60);
      g.fillStyle(0x06d6a0).fillCircle(pos.x, pos.y, 10);
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scene: Bezier }));
  stage.say('curve.p1 / p2 are Vector2; updateArcLengths(); getDistancePoints(40); getTangentAt(u)');
  return stage.dispose;
};

export default mount;
