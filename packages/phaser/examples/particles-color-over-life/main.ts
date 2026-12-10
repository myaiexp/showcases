// A flame: the color array fades each particle through hot to cool colours over its life
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Click to move the flame.' });

  class Demo extends Phaser.Scene {
    create() {
      const g = this.add.graphics();
      g.fillStyle(0xffffff, 0.2).fillCircle(32, 32, 32);
      g.fillStyle(0xffffff, 0.6).fillCircle(32, 32, 20);
      g.fillStyle(0xffffff, 1).fillCircle(32, 32, 9);
      g.generateTexture('puff', 64, 64);
      g.destroy();

      const fire = this.add.particles(400, 480, 'puff', {
        frequency: 16,
        lifespan: { min: 900, max: 1500 },
        speedY: { min: -140, max: -60 },
        speedX: { min: -25, max: 25 },
        x: { min: -30, max: 30 },
        scale: { start: 0.8, end: 0, ease: 'quad.in' },
        alpha: { start: 0.3, end: 0 },
        // Each particle walks through these four colours over its lifetime.
        color: [0xfff3a8, 0xfacc22, 0xf83600, 0x5a0a04],
        colorEase: 'quad.out',
        blendMode: 'ADD',
      });
      this.input.on('pointerdown', (p: Phaser.Input.Pointer) => fire.setPosition(p.x, p.y + 60));
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, backgroundColor: '#07080d', scene: Demo }));
  stage.say('color: [0xfff3a8, 0xfacc22, 0xf83600, 0x5a0a04], colorEase: quad.out');
  return stage.dispose;
};

export default mount;
