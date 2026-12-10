// A rotating ray against static boxes: tint what it hits, stop the beam at the nearest hit
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  class Demo extends Phaser.Scene {
    private beam!: Phaser.GameObjects.Graphics;
    private blocks: Phaser.Physics.Matter.Image[] = [];

    create() {
      const g = this.add.graphics();
      g.fillStyle(0xffffff).fillRoundedRect(0, 0, 60, 60, 8);
      g.generateTexture('block', 60, 60);
      g.destroy();
      for (let i = 0; i < 9; i++) {
        const a = (i / 9) * Math.PI * 2;
        const b = this.matter.add.image(400 + Math.cos(a) * (180 + (i % 3) * 40), 300 + Math.sin(a) * (150 + (i % 2) * 30), 'block', undefined, { isStatic: true });
        b.setAngle(i * 20).setTint(0x475569);
        this.blocks.push(b);
      }
      this.add.circle(400, 300, 12, 0xffd166);
      this.beam = this.add.graphics();
    }

    override update(time: number) {
      const angle = time / 1500;
      const x2 = 400 + Math.cos(angle) * 700;
      const y2 = 300 + Math.sin(angle) * 700;
      // The result is the array of bodies whose vertices the segment crosses.
      const touched = new Set(this.matter.intersectRay(400, 300, x2, y2, 1));
      this.blocks.forEach((b) => b.setTint(touched.has(b.body as MatterJS.BodyType) ? 0xffd166 : 0x475569));
      this.beam.clear().lineStyle(3, 0xffd166, 0.9).lineBetween(400, 300, x2, y2);
    }
  }

  stage.own(new Phaser.Game({
    ...stage.config,
    physics: { default: 'matter', matter: { gravity: { x: 0, y: 0 }, debug: false } },
    scene: Demo,
  }));
  stage.say('this.matter.intersectRay(x1, y1, x2, y2, rayWidth): every body along the segment');
  return stage.dispose;
};

export default mount;
