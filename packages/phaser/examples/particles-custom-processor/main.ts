// A custom ParticleProcessor that pushes smoke sideways, with a wind strength that swings both ways
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

class Wind extends Phaser.GameObjects.Particles.ParticleProcessor {
  strength = 0;
  constructor() {
    super(0, 0, true);
  }
  // Called for every live particle on every step.
  override update(particle: Phaser.GameObjects.Particles.Particle, _delta: number, step: number): void {
    particle.velocityX += this.strength * step;
  }
}

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Move the pointer left or right of centre to set the wind yourself.' });

  class Demo extends Phaser.Scene {
    create() {
      const g = this.add.graphics();
      g.fillStyle(0xffffff, 0.12).fillCircle(32, 32, 32);
      g.fillStyle(0xffffff, 0.25).fillCircle(32, 32, 20);
      g.generateTexture('smoke', 64, 64);
      g.destroy();

      const smoke = this.add.particles(400, 540, 'smoke', {
        frequency: 40,
        lifespan: 4000,
        speedY: { min: -120, max: -80 },
        scale: { start: 0.6, end: 2.5 },
        alpha: { start: 0.9, end: 0 },
        tint: 0xc9d4e4,
      });
      const wind = new Wind();
      smoke.addParticleProcessor(wind);

      const arrow = this.add.text(400, 60, '', { fontFamily: 'monospace', fontSize: '28px', color: '#9aa4b2' }).setOrigin(0.5);
      let manual = false;
      this.input.on('pointermove', (p: Phaser.Input.Pointer) => {
        manual = true;
        wind.strength = (p.x - 400) * 0.6;
      });
      const gust = { v: 0 };
      this.tweens.add({ targets: gust, v: { from: -120, to: 120 }, duration: 3500, yoyo: true, repeat: -1, ease: 'sine.inOut' });
      this.events.on('update', () => {
        if (!manual) wind.strength = gust.v;
        arrow.setText(wind.strength < 0 ? '<<< wind' : 'wind >>>').setAlpha(Math.min(1, Math.abs(wind.strength) / 60 + 0.2));
      });
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scene: Demo }));
  stage.say('class Wind extends ParticleProcessor { update(particle, delta, step) { particle.velocityX += … } }');
  return stage.dispose;
};

export default mount;
