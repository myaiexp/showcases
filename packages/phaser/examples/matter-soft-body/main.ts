// A soft body: particles with constraints that deform and recover
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Grab the soft body with the pointer.' });

  class Demo extends Phaser.Scene {
    create() {
      this.matter.add.rectangle(400, 560, 600, 30, { isStatic: true, restitution: 0.1 });
      // cols, rows, column gap, row gap, cross braces, particle radius, particle options, constraint options
      this.matter.add.softBody(300, 80, 8, 6, 0, 0, true, 16, { friction: 0.2, restitution: 0.3 }, { stiffness: 0.25, damping: 0.05 });
      this.matter.add.softBody(480, -200, 3, 3, 0, 0, true, 14, { friction: 0.4 }, { stiffness: 0.9 });
      this.matter.add.mouseSpring();
    }
  }

  stage.own(new Phaser.Game({
    ...stage.config,
    physics: {
      default: 'matter',
      matter: {
        gravity: { x: 0, y: 1 },
        setBounds: true,
        debug: { showJoint: true, jointColor: 0x9be58a, lineColor: 0xffd166, renderFill: false, jointLineThickness: 2 },
      },
    },
    scene: Demo,
  }));
  stage.say('matter.add.softBody(x, y, cols, rows, 0, 0, crossBrace, radius, bodyOpts, { stiffness })');
  return stage.dispose;
};

export default mount;
