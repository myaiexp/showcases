// Paths: beginPath, moveTo, lineTo, arc, slice, closePath, fillPath, strokePath (angles in radians)
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const SLICES = [0.35, 0.25, 0.2, 0.12, 0.08];
const COLORS = [0xef476f, 0xffd166, 0x06d6a0, 0x118ab2, 0x8338ec];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  class Paths extends Phaser.Scene {
    private gfx!: Phaser.GameObjects.Graphics;
    create() {
      this.gfx = this.add.graphics();
    }
    override update(time: number) {
      const t = time / 1000;
      const g = this.gfx.clear();
      // Pie: each slice() is a closed wedge. The whole pie grows in and out over time.
      const grow = Math.min(1, (Math.sin(t * 0.8) + 1.2) / 1.6);
      let a = -Math.PI / 2;
      SLICES.forEach((share, i) => {
        const end = a + share * grow * Math.PI * 2;
        g.fillStyle(COLORS[i]!).slice(200, 300, 150 + (i === 0 ? 10 : 0), a, end, false).fillPath();
        a += share * Math.PI * 2;
      });
      // Ring: an open arc stroked with a thick line.
      g.lineStyle(16, 0x7dd3fc).beginPath().arc(560, 150, 90, -Math.PI / 2, -Math.PI / 2 + ((t * 0.7) % 1) * Math.PI * 2, false).strokePath();
      // Star: moveTo / lineTo round ten points, closed and both filled and stroked.
      g.beginPath();
      for (let i = 0; i < 10; i++) {
        const r = i % 2 ? 40 : 95;
        const ang = t + (i / 10) * Math.PI * 2;
        const x = 560 + Math.cos(ang) * r;
        const y = 420 + Math.sin(ang) * r;
        if (i === 0) g.moveTo(x, y);
        else g.lineTo(x, y);
      }
      g.closePath().fillStyle(0xffd166).fillPath().lineStyle(4, 0xffffff).strokePath();
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scene: Paths }));
  stage.say('slice(…).fillPath(), arc(…).strokePath(), moveTo/lineTo/closePath');
  return stage.dispose;
};

export default mount;
