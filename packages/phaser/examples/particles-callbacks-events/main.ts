// Counting emitted and dead particles with callbacks, and restarting on the complete event
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  class Demo extends Phaser.Scene {
    create() {
      const g = this.add.graphics();
      g.fillStyle(0xffffff, 0.25).fillCircle(16, 16, 16);
      g.fillStyle(0xffffff, 1).fillCircle(16, 16, 6);
      g.generateTexture('spark', 32, 32);
      g.destroy();

      const text = this.add.text(30, 30, '', { fontFamily: 'monospace', fontSize: '22px', color: '#e6e9ef', lineSpacing: 8 });
      let born = 0;
      let died = 0;
      let state = 'emitting';

      const emitter = this.add.particles(400, 360, 'spark', {
        speed: { min: 60, max: 220 },
        lifespan: 1500,
        frequency: 30,
        duration: 2500, // emission stops by itself after 2.5 s
        scale: { start: 0.7, end: 0 },
        color: [0xffffff, 0x9be7ff, 0x2f8cff],
        blendMode: 'ADD',
        emitCallback: () => born++,
        deathCallback: () => died++,
      });
      emitter.on('stop', () => (state = 'stopped, particles still alive'));
      emitter.on('complete', () => {
        state = 'complete';
        // Start a new cycle a moment after the last particle has died.
        this.time.delayedCall(900, () => {
          born = died = 0;
          state = 'emitting';
          emitter.start();
        });
      });

      this.events.on('update', () => {
        text.setText([`emitted ${born}`, `died    ${died}`, `alive   ${emitter.getAliveParticleCount()}`, `state   ${state}`]);
      });
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scene: Demo }));
  stage.say('emitCallback, deathCallback, duration, and the stop / complete events');
  return stage.dispose;
};

export default mount;
