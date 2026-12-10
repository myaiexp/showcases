// A gravity well bends the paths of particles; its power is tweened from pulling to pushing
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Click to put the well where you click.' });

  class Demo extends Phaser.Scene {
    create() {
      const g = this.add.graphics();
      g.fillStyle(0xffffff, 0.25).fillCircle(16, 16, 16);
      g.fillStyle(0xffffff, 1).fillCircle(16, 16, 6);
      g.generateTexture('spark', 32, 32);
      g.destroy();

      const emitter = this.add.particles(100, 300, 'spark', {
        speed: { min: 60, max: 160 },
        angle: { min: -30, max: 30 },
        lifespan: 6000,
        frequency: 40,
        scale: { start: 0.5, end: 0.1 },
        color: [0xffffff, 0x7fd1ff, 0x4a6cff],
        blendMode: 'ADD',
      });

      const well = emitter.createGravityWell({ x: 500, y: 300, power: 3, epsilon: 100, gravity: 80 });
      const marker = this.add.circle(well.x, well.y, 10, 0xffffff, 0.8);
      const ring = this.add.circle(well.x, well.y, 26).setStrokeStyle(2, 0xffffff, 0.5);

      // Positive power attracts, negative repels: the tween sweeps through both.
      this.tweens.add({ targets: well, power: { from: 3, to: -1.5 }, duration: 3500, yoyo: true, repeat: -1, ease: 'sine.inOut' });
      this.tweens.add({ targets: well, y: { from: 180, to: 420 }, duration: 4500, yoyo: true, repeat: -1, ease: 'sine.inOut' });
      this.input.on('pointerdown', (p: Phaser.Input.Pointer) => {
        well.x = p.x;
        well.y = p.y;
      });

      this.events.on('update', () => {
        marker.setPosition(well.x, well.y).setFillStyle(well.power >= 0 ? 0x7fffa8 : 0xff7f7f, 0.8);
        ring.setPosition(well.x, well.y);
      });
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scene: Demo }));
  stage.say('emitter.createGravityWell({ x, y, power, epsilon, gravity }): green attracts, red repels');
  return stage.dispose;
};

export default mount;
