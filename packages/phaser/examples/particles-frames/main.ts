// The frame option with cycle: true, over a texture cut into frames in code
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  class Demo extends Phaser.Scene {
    create() {
      // One 128×32 canvas, four 32px cells, each registered as a named frame.
      const tex = this.textures.createCanvas('shapes', 128, 32)!;
      const c = tex.getContext();
      const colors = ['#ff6b6b', '#ffd166', '#6fd3ff', '#9be58a'];
      colors.forEach((col, i) => {
        c.fillStyle = col;
        c.beginPath();
        if (i === 0) c.arc(16 + i * 32, 16, 13, 0, Math.PI * 2);
        else if (i === 1) c.rect(i * 32 + 3, 3, 26, 26);
        else if (i === 2) c.moveTo(i * 32 + 16, 3), c.lineTo(i * 32 + 29, 29), c.lineTo(i * 32 + 3, 29);
        else c.moveTo(i * 32 + 16, 2), c.lineTo(i * 32 + 30, 16), c.lineTo(i * 32 + 16, 30), c.lineTo(i * 32 + 2, 16);
        c.fill();
        tex.add(`s${i}`, 0, i * 32, 0, 32, 32);
      });
      tex.refresh();

      this.add.particles(100, 300, 'shapes', {
        frequency: 70,
        lifespan: 3200,
        speedX: 200,
        speedY: { min: -30, max: 30 },
        frame: { frames: ['s0', 's1', 's2', 's3'], cycle: true, quantity: 4 },
        scale: 1.4,
      });
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scene: Demo }));
  stage.say("frame: { frames: ['s0', 's1', 's2', 's3'], cycle: true, quantity: 4 }");
  return stage.dispose;
};

export default mount;
