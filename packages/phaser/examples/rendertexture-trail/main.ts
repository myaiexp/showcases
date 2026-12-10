// Fading trails: darken the RenderTexture a little each frame, then stamp the moving objects
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  class Demo extends Phaser.Scene {
    private trail!: Phaser.GameObjects.RenderTexture;

    create() {
      const g = this.add.graphics();
      g.fillStyle(0xffffff, 0.15).fillCircle(24, 24, 24);
      g.fillStyle(0xffffff, 0.5).fillCircle(24, 24, 15);
      g.fillStyle(0xffffff, 1).fillCircle(24, 24, 7);
      g.generateTexture('brush', 48, 48);
      g.destroy();
      this.trail = this.add.renderTexture(400, 300, 800, 600);
      this.trail.fill(0x05070d);
      this.trail.render();
    }

    override update(time: number) {
      const t = time / 1000;
      // A faint black layer every frame makes older stamps fade away.
      this.trail.fill(0x05070d, 0.08);
      const colors = [0xff6b6b, 0xffd166, 0x6fd3ff, 0x9be58a];
      colors.forEach((tint, i) => {
        const a = t * (1 + i * 0.35) + i * 1.5;
        const r = 90 + i * 55;
        this.trail.stamp('brush', undefined, 400 + Math.cos(a) * r, 300 + Math.sin(a * 1.1) * r * 0.8, { tint, scale: 1 });
      });
      this.trail.render();
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scene: Demo }));
  stage.say('every frame: rt.fill(0x05070d, 0.08); rt.stamp(...); rt.render()');
  return stage.dispose;
};

export default mount;
