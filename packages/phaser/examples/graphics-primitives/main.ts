// Graphics primitives: fillStyle / lineStyle then fillRect, strokeCircle, fillEllipse, fillTriangle, lineBetween, fillPoint
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  class Primitives extends Phaser.Scene {
    private gfx!: Phaser.GameObjects.Graphics;
    create() {
      this.gfx = this.add.graphics();
    }
    override update(time: number) {
      const t = time / 1000;
      const g = this.gfx.clear();
      // Style first, then the call that uses it.
      g.fillStyle(0xef476f).fillRect(60, 60 + Math.sin(t) * 20, 140, 100);
      g.lineStyle(5, 0xffffff).strokeRect(60, 60 + Math.sin(t) * 20, 140, 100);
      g.lineStyle(6, 0xffd166).strokeCircle(330, 120, 50 + Math.sin(t * 2) * 12);
      g.fillStyle(0x06d6a0).fillCircle(330, 120, 24);
      g.fillStyle(0x118ab2).fillEllipse(540, 120, 150 + Math.sin(t * 1.5) * 50, 90);
      g.fillStyle(0x8338ec).fillTriangle(660, 170, 730, 60 + Math.sin(t) * 15, 790, 170);
      g.lineStyle(3, 0x9be7ff);
      for (let i = 0; i < 12; i++) {
        const a = t + (i / 12) * Math.PI;
        g.lineBetween(150, 400, 150 + Math.cos(a) * 110, 400 + Math.sin(a) * 110);
      }
      g.fillStyle(0xffffff);
      for (let i = 0; i < 90; i++) {
        const a = i * 0.35 + t;
        g.fillPoint(520 + Math.cos(a) * i * 2.4, 410 + Math.sin(a) * i * 1.5, 3 + (i % 3));
      }
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scene: Primitives }));
  stage.say('fillRect, strokeRect, strokeCircle, fillEllipse, fillTriangle, lineBetween, fillPoint');
  return stage.dispose;
};

export default mount;
