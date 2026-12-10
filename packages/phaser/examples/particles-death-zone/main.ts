// Death zones: drops die on entering a rectangle; a second emitter is confined by an onLeave circle
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  class Demo extends Phaser.Scene {
    create() {
      const g = this.add.graphics();
      g.fillStyle(0xffffff, 0.3).fillCircle(8, 8, 8);
      g.fillStyle(0xffffff, 1).fillCircle(8, 8, 4);
      g.generateTexture('dot', 16, 16);
      g.destroy();

      const plate = new Phaser.Geom.Rectangle(80, 380, 300, 30);
      this.add.rectangle(plate.centerX, plate.centerY, plate.width, plate.height, 0x3b4a66);
      const hits = this.add.particles(0, 0, 'dot', { emitting: false, speed: { min: 20, max: 90 }, lifespan: 300, scale: { start: 0.8, end: 0 }, tint: 0x9be7ff });

      const rain = this.add.particles(230, 40, 'dot', {
        frequency: 25,
        lifespan: 5000,
        x: { min: -140, max: 140 },
        speedY: 120,
        gravityY: 200,
        tint: 0x6fd3ff,
        // Particles die the moment they are inside the rectangle.
        deathZone: { type: 'onEnter', source: plate },
      });
      rain.on('deathzone', (_e: unknown, p: Phaser.GameObjects.Particles.Particle) => hits.explode(1, p.x + 230, p.y + 40));

      // onLeave: particles die once they leave the circle, so they stay confined to it.
      const area = new Phaser.Geom.Circle(590, 300, 130);
      this.add.circle(area.x, area.y, area.radius).setStrokeStyle(2, 0xffffff, 0.35);
      this.add.particles(590, 300, 'dot', {
        frequency: 20,
        lifespan: 6000,
        speed: { min: 60, max: 160 },
        tint: 0xffd166,
        blendMode: 'ADD',
        deathZone: { type: 'onLeave', source: area },
      });
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scene: Demo }));
  stage.say("deathZone { type: 'onEnter' } kills drops on the slab, { type: 'onLeave' } keeps sparks inside the ring");
  return stage.dispose;
};

export default mount;
