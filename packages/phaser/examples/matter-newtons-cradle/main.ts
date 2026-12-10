// A prebuilt composite: Newton's cradle, set going by moving the end ball
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Drag a ball sideways and let go.' });

  class Demo extends Phaser.Scene {
    create() {
      // x, y, number of balls, ball size, string length
      const cradle = this.matter.add.newtonsCradle(280, 100, 5, 30, 300);
      const first = cradle.bodies[0]!;
      this.matter.body.translate(first, { x: -180, y: -100 });
      this.matter.add.mouseSpring();
      void first;
    }
  }

  stage.own(new Phaser.Game({
    ...stage.config,
    physics: {
      default: 'matter',
      matter: {
        gravity: { x: 0, y: 1 },
        debug: { showJoint: true, jointColor: 0xffffff, jointLineThickness: 3, renderFill: true, fillColor: 0x6fd3ff, lineColor: 0xffffff },
      },
    },
    scene: Demo,
  }));
  stage.say("matter.add.newtonsCradle(x, y, number, size, length): a ready-made composite of balls on constraints");
  return stage.dispose;
};

export default mount;
