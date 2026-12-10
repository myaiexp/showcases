// Phaser.Geom.Intersects: CircleToRectangle, GetCircleToRectangle, GetLineToCircle, TriangleToTriangle
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  class Hits extends Phaser.Scene {
    private gfx!: Phaser.GameObjects.Graphics;
    create() {
      this.gfx = this.add.graphics();
    }
    override update(time: number) {
      const t = time / 1000;
      const g = this.gfx.clear();
      const style = (hit: boolean) => g.lineStyle(5, hit ? 0xef476f : 0x7dd3fc);

      // 1. circle against a fixed rectangle
      const rect = new Phaser.Geom.Rectangle(110, 150, 180, 120);
      const circle = new Phaser.Geom.Circle(200 + Math.cos(t) * 170, 210 + Math.sin(t * 1.4) * 140, 55);
      style(Phaser.Geom.Intersects.CircleToRectangle(circle, rect)).strokeRectShape(rect).strokeCircleShape(circle);
      Phaser.Geom.Intersects.GetCircleToRectangle(circle, rect).forEach((p) => g.fillStyle(0xffd166).fillCircle(p.x, p.y, 7));

      // 2. a rotating line against a circle
      const c2 = new Phaser.Geom.Circle(590, 150, 70);
      const a = t * 0.8;
      const line = new Phaser.Geom.Line(590 + Math.cos(a) * 190 - 90, 150 + Math.sin(a) * 120, 590 - Math.cos(a) * 190 + 90, 150 - Math.sin(a) * 120);
      style(Phaser.Geom.Intersects.LineToCircle(line, c2)).strokeCircleShape(c2);
      g.lineStyle(3, 0xffffff).strokeLineShape(line);
      Phaser.Geom.Intersects.GetLineToCircle(line, c2).forEach((p) => g.fillStyle(0xffd166).fillCircle(p.x, p.y, 7));

      // 3. two triangles, one fixed and one orbiting
      const t1 = new Phaser.Geom.Triangle(160, 520, 260, 360, 360, 520);
      const cx = 360 + Math.cos(t * 0.9) * 160;
      const cy = 440 + Math.sin(t * 1.3) * 60;
      const t2 = new Phaser.Geom.Triangle(cx - 70, cy + 60, cx, cy - 70, cx + 70, cy + 60);
      style(Phaser.Geom.Intersects.TriangleToTriangle(t1, t2)).strokeTriangleShape(t1).strokeTriangleShape(t2);
      Phaser.Geom.Intersects.GetTriangleToTriangle(t1, t2).forEach((p) => g.fillStyle(0xffd166).fillCircle(p.x, p.y, 6));

      // 4. circle against circle
      const ca = new Phaser.Geom.Circle(620, 440, 70);
      const cb = new Phaser.Geom.Circle(620 + Math.cos(t * 1.1) * 130, 440 + Math.sin(t * 0.9) * 40, 50);
      style(Phaser.Geom.Intersects.CircleToCircle(ca, cb)).strokeCircleShape(ca).strokeCircleShape(cb);
      Phaser.Geom.Intersects.GetCircleToCircle(ca, cb).forEach((p) => g.fillStyle(0xffd166).fillCircle(p.x, p.y, 7));
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scene: Hits }));
  stage.say('Geom.Intersects.CircleToRectangle / LineToCircle / TriangleToTriangle and their Get… points');
  return stage.dispose;
};

export default mount;
