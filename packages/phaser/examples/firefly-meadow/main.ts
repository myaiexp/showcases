// Firefly Meadow: tens of thousands of glowing members on one SpriteGPULayer, animated on the GPU
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const COLORS = [0xfff3a0, 0xd8ff8a, 0xffd27a, 0xa8fff0];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  let count = stage.preview ? 6000 : 40000;
  let meadow: Meadow | null = null;

  class Meadow extends Phaser.Scene {
    layer: Phaser.GameObjects.SpriteGPULayer | null = null;

    create() {
      const g = this.add.graphics();
      g.fillStyle(0xffffff, 0.12).fillCircle(8, 8, 8);
      g.fillStyle(0xffffff, 0.35).fillCircle(8, 8, 4);
      g.fillStyle(0xffffff, 1).fillCircle(8, 8, 1.6);
      g.generateTexture('fly', 16, 16);
      g.clear().fillStyle(0x0d1f17);
      for (let x = -20; x < 820; x += 6) g.fillTriangle(x, 600, x + 3, 520 + Math.sin(x * 0.07) * 30, x + 7, 600);
      g.generateTexture('grass', 800, 600);
      g.destroy();

      this.add.image(400, 300, 'grass').setDepth(1);
      this.populate();
      meadow = this;
    }

    populate() {
      this.layer?.destroy();
      // The layer holds `count` members in one GPU buffer and draws them all in a single call.
      const layer = this.add.spriteGPULayer('fly', count);
      const rnd = Phaser.Math.RND;
      for (let i = 0; i < count; i++) {
        const tint = rnd.pick(COLORS);
        // Each animated property is { base, amplitude, duration, ease, delay }: the GPU plays it, with yoyo.
        layer.addMember({
          x: { base: rnd.between(-20, 820), amplitude: rnd.between(-60, 60), duration: rnd.between(2500, 7000), ease: 'Sine.easeInOut', delay: rnd.between(0, 7000) },
          y: { base: rnd.between(40, 600), amplitude: rnd.between(-40, 40), duration: rnd.between(2000, 5000), ease: 'Sine.easeInOut', delay: rnd.between(0, 5000) },
          alpha: { base: 0.05, amplitude: 0.95, duration: rnd.between(600, 2400), ease: 'Quad.easeInOut', delay: rnd.between(0, 2400) },
          scaleX: rnd.realInRange(0.5, 1.3),
          scaleY: rnd.realInRange(0.5, 1.3),
          tintTopLeft: tint,
          tintTopRight: tint,
          tintBottomLeft: tint,
          tintBottomRight: tint,
          tintBlend: 1,
        });
      }
      layer.setBlendMode(Phaser.BlendModes.ADD);
      this.layer = layer;
      stage.say(`add.spriteGPULayer: ${count.toLocaleString('en')} members, one draw call, motion animated on the GPU`);
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, backgroundColor: '#04080c', scene: Meadow }));
  stage.select('fireflies', {
    options: [10000, 40000, 150000, 400000].map((n) => ({ value: n, label: n.toLocaleString('en') })),
    value: count,
    onChange: (n) => {
      count = n;
      meadow?.populate();
    },
  });
  return stage.dispose;
};

export default mount;
