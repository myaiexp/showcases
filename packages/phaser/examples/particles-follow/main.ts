// An emitter follows a ship moving along a looping path and leaves an exhaust trail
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
      g.clear();
      g.fillStyle(0xe6e9ef, 1).fillTriangle(0, 0, 40, 14, 0, 28);
      g.generateTexture('ship', 40, 28);
      g.destroy();

      const ship = this.add.image(0, 0, 'ship');
      const path = new Phaser.Curves.Ellipse(400, 300, 280, 180);
      const t = { v: 0 };
      this.tweens.add({ targets: t, v: 1, duration: 5000, repeat: -1 });

      const trail = this.add.particles(0, 0, 'spark', {
        lifespan: 900,
        frequency: 14,
        speed: { min: 10, max: 40 },
        scale: { start: 0.7, end: 0 },
        alpha: { start: 0.8, end: 0 },
        color: [0xffffff, 0xffc15a, 0xff5a2a],
        blendMode: 'ADD',
      });
      // The offset is in world pixels, so the trail starts behind the nose.
      trail.startFollow(ship, -20, 0);

      const v = new Phaser.Math.Vector2();
      this.events.on('update', () => {
        path.getPoint(t.v, v);
        ship.setPosition(v.x, v.y);
        path.getTangent(t.v, v);
        ship.setRotation(v.angle());
      });
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scene: Demo }));
  stage.say('emitter.startFollow(ship, -20, 0)');
  return stage.dispose;
};

export default mount;
