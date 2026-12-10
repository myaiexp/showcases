// Fireworks: rockets trail sparks, burst into coloured shells and fall under gravity
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const COLORS = [
  [0xffffff, 0xffe066, 0xff8a00, 0x8a1c00],
  [0xffffff, 0x9be7ff, 0x2f8cff, 0x14246b],
  [0xffffff, 0xffa8e8, 0xff3fa4, 0x5c0a3f],
  [0xffffff, 0xb6ffa1, 0x35d46a, 0x0b4a24],
];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Click anywhere to launch a rocket at that spot.' });

  class Show extends Phaser.Scene {
    create() {
      // One soft round spark, drawn once and used by every emitter.
      const g = this.add.graphics();
      g.fillStyle(0xffffff, 0.25).fillCircle(16, 16, 16);
      g.fillStyle(0xffffff, 1).fillCircle(16, 16, 6);
      g.generateTexture('spark', 32, 32);
      g.destroy();

      // Each shell is a one-shot burst (emitting: false, then explode) that fades through its colours.
      const shells = COLORS.map((color) =>
        this.add.particles(0, 0, 'spark', {
          emitting: false,
          speed: { min: 80, max: 340 },
          lifespan: { min: 1100, max: 1800 },
          gravityY: 160,
          scale: { start: 0.55, end: 0 },
          color,
          colorEase: 'quad.out',
          blendMode: 'ADD',
        }),
      );

      const launch = (x: number, y: number) => {
        const rocket = this.add.image(x, 600, 'spark').setScale(0.5).setBlendMode('ADD');
        // The trail follows the rocket while it climbs.
        const trail = this.add.particles(0, 0, 'spark', {
          follow: rocket,
          speed: { min: 10, max: 40 },
          angle: { min: 70, max: 110 },
          lifespan: 500,
          scale: { start: 0.35, end: 0 },
          alpha: { start: 0.8, end: 0 },
          tint: 0xffd28a,
          blendMode: 'ADD',
        });
        this.tweens.add({
          targets: rocket,
          y,
          duration: 900,
          ease: 'quad.out',
          onComplete: () => {
            Phaser.Utils.Array.GetRandom(shells).explode(90, rocket.x, rocket.y);
            this.cameras.main.shake(120, 0.004);
            trail.stop();
            rocket.destroy();
            this.time.delayedCall(600, () => trail.destroy());
          },
        });
      };

      this.input.on('pointerdown', (p: Phaser.Input.Pointer) => launch(p.x, Math.min(p.y, 420)));

      // A volley on a timer keeps the sky busy in cards and between clicks.
      this.time.addEvent({
        delay: 700,
        loop: true,
        callback: () => launch(Phaser.Math.Between(120, 680), Phaser.Math.Between(110, 300)),
      });
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, backgroundColor: '#05060c', scene: Show }));
  stage.say('add.particles bursts with explode(), trails with follow, colour over life with color');
  return stage.dispose;
};

export default mount;
