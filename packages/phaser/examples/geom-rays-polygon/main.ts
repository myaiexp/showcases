// Ray casting: Phaser.Geom.Line.SetToAngle + Intersects.GetLineToPolygon(line, polygon, true)
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  class Rays extends Phaser.Scene {
    private gfx!: Phaser.GameObjects.Graphics;
    private room = new Phaser.Geom.Polygon([60, 60, 520, 40, 740, 160, 700, 420, 540, 560, 300, 480, 100, 540, 40, 300]);
    create() {
      this.gfx = this.add.graphics();
    }
    override update(time: number) {
      const t = time / 1000;
      const ox = 400 + Math.sin(t * 0.7) * 160;
      const oy = 300 + Math.sin(t * 1.1) * 110;
      const g = this.gfx.clear();
      g.fillStyle(0x16202e).fillPoints(this.room.points, true);
      const inside = Phaser.Geom.Polygon.Contains(this.room, ox, oy);
      const ray = new Phaser.Geom.Line();
      const ends: Phaser.Math.Vector2[] = [];
      for (let i = 0; i < 72; i++) {
        // A line of length 900 from the origin at this angle, treated as an endless ray.
        Phaser.Geom.Line.SetToAngle(ray, ox, oy, (i / 72) * Math.PI * 2, 900);
        const hit = Phaser.Geom.Intersects.GetLineToPolygon(ray, this.room, true);
        if (hit) ends.push(new Phaser.Math.Vector2(hit.x, hit.y));
      }
      g.fillStyle(0xffd166, 0.18).fillPoints(ends, true);
      g.lineStyle(1, 0xffd166, 0.45);
      ends.forEach((e) => g.lineBetween(ox, oy, e.x, e.y));
      g.lineStyle(5, 0x7dd3fc).strokePoints(this.room.points, true);
      g.fillStyle(inside ? 0xffffff : 0xef476f).fillCircle(ox, oy, 10);
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scene: Rays }));
  stage.say('Geom.Line.SetToAngle(line, x, y, angle, length) + Geom.Intersects.GetLineToPolygon(line, polygon, true)');
  return stage.dispose;
};

export default mount;
