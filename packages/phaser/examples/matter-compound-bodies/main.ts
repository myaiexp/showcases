// Compound bodies: several shapes acting as one rigid object, shown by debug outlines
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  class Demo extends Phaser.Scene {
    create() {
      const spawn = (x: number, y: number) => {
        const { bodies, body } = this.matter;
        const bar = bodies.rectangle(x, y, 120, 24);
        const left = bodies.circle(x - 60, y, 24);
        const right = bodies.circle(x + 60, y, 24);
        const stem = bodies.rectangle(x, y + 40, 24, 70);
        // The first part is the parent; the rest move and rotate with it.
        const compound = body.create({ parts: [bar, left, right, stem], restitution: 0.4 });
        this.matter.world.add(compound);
        this.matter.body.setAngle(compound, Phaser.Math.FloatBetween(-1, 1));
        return compound;
      };
      for (let i = 0; i < 6; i++) spawn(160 + i * 100, -i * 120);
      this.matter.add.rectangle(400, 590, 900, 30, { isStatic: true });
      this.time.addEvent({ delay: 2200, loop: true, callback: () => spawn(Phaser.Math.Between(150, 650), -50) });
    }
  }

  stage.own(new Phaser.Game({
    ...stage.config,
    physics: {
      default: 'matter',
      matter: { gravity: { x: 0, y: 1 }, setBounds: { x: 0, y: -400, width: 800, height: 1000 }, debug: { renderFill: true, fillColor: 0x25385f, lineColor: 0x6fd3ff, showAngleIndicator: true } },
    },
    scene: Demo,
  }));
  stage.say('matter.body.create({ parts: [bar, circle, circle, stem] }), added with matter.world.add()');
  return stage.dispose;
};

export default mount;
