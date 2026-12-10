// moveToX/moveToY: particles born on a ring all converge on a target that follows a path
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Click to move the target.' });

  class Demo extends Phaser.Scene {
    create() {
      const g = this.add.graphics();
      g.fillStyle(0xffffff, 0.25).fillCircle(16, 16, 16);
      g.fillStyle(0xffffff, 1).fillCircle(16, 16, 6);
      g.generateTexture('spark', 32, 32);
      g.destroy();

      const target = { x: 400, y: 300 };
      const marker = this.add.circle(target.x, target.y, 12).setStrokeStyle(3, 0xffffff, 0.8);
      this.tweens.add({ targets: target, x: { from: 330, to: 470 }, y: { from: 250, to: 350 }, duration: 2400, yoyo: true, repeat: -1, ease: 'sine.inOut' });

      this.add.particles(0, 0, 'spark', {
        frequency: 20,
        lifespan: 1400,
        emitZone: { type: 'edge', source: new Phaser.Geom.Circle(400, 300, 260), quantity: 90 },
        scale: { start: 0.6, end: 0.1 },
        color: [0xff6b6b, 0xffd166, 0xffffff],
        blendMode: 'ADD',
        // A callback is read as each particle is emitted, so new particles head for the target's current spot.
        moveToX: () => target.x,
        moveToY: () => target.y,
      });
      this.input.on('pointerdown', (p: Phaser.Input.Pointer) => {
        this.tweens.killTweensOf(target);
        target.x = p.x;
        target.y = p.y;
      });
      this.events.on('update', () => {
        marker.setPosition(target.x, target.y);
      });
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scene: Demo }));
  stage.say('moveToX / moveToY pull every particle to one point, ignoring angle and speed');
  return stage.dispose;
};

export default mount;
