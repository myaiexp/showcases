// Flow vs explode: one emitter streams continuously, the other fires batches with explode()
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Click to explode a burst at the pointer.' });

  class Demo extends Phaser.Scene {
    create() {
      const g = this.add.graphics();
      g.fillStyle(0xffffff, 0.25).fillCircle(16, 16, 16);
      g.fillStyle(0xffffff, 1).fillCircle(16, 16, 6);
      g.generateTexture('spark', 32, 32);
      g.destroy();

      // Flow mode: `quantity` particles every `frequency` ms.
      this.add.particles(210, 420, 'spark', {
        frequency: 60,
        quantity: 2,
        speed: { min: 80, max: 200 },
        angle: { min: 250, max: 290 },
        lifespan: 1400,
        gravityY: 200,
        scale: { start: 0.6, end: 0 },
        tint: 0x6fd3ff,
        blendMode: 'ADD',
      });

      // Explode mode: no automatic emission, one call releases the whole batch.
      const burst = this.add.particles(590, 400, 'spark', {
        emitting: false,
        speed: { min: 80, max: 320 },
        lifespan: 1000,
        gravityY: 200,
        scale: { start: 0.6, end: 0 },
        tint: 0xffb347,
        blendMode: 'ADD',
      });
      this.time.addEvent({ delay: 900, loop: true, callback: () => burst.explode(40) });
      this.input.on('pointerdown', (p: Phaser.Input.Pointer) => burst.explode(40, p.x, p.y));

      const style = { fontFamily: 'monospace', fontSize: '22px', color: '#9aa4b2' };
      this.add.text(210, 520, 'flow', style).setOrigin(0.5);
      this.add.text(590, 520, 'explode(40)', style).setOrigin(0.5);
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scene: Demo }));
  stage.say('Left: frequency 60, quantity 2 (flow). Right: explode(40) every 0.9 s.');
  return stage.dispose;
};

export default mount;
