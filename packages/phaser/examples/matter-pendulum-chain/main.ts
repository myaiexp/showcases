// A rope: bodies in a stack are chained together and the first one is pinned to the world
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Drag the rope with the pointer.' });

  class Demo extends Phaser.Scene {
    create() {
      const group = this.matter.world.nextGroup(true); // negative group: links never collide with each other
      const rope = this.matter.add.stack(180, 120, 14, 1, 0, 0, (x: number, y: number) =>
        this.matter.bodies.circle(x, y, 14, { collisionFilter: { group, category: 1, mask: 0xffffffff }, frictionAir: 0.01 }),
      );
      this.matter.add.chain(rope, 0.5, 0, -0.5, 0, { stiffness: 0.9, length: 8 });
      // Pin the first body to a point in the world.
      this.matter.add.worldConstraint(rope.bodies[0]!, 0, 1, { pointA: { x: 180, y: 120 } });
      // A heavy weight on the end.
      const weight = this.matter.add.circle(0, 0, 40, { density: 0.01 });
      this.matter.body.setPosition(weight, { x: 180 + 14 * 28 + 20, y: 120 });
      this.matter.add.constraint(rope.bodies[13]!, weight, 40, 0.9);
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
        debug: { showJoint: true, jointColor: 0xffd166, jointLineThickness: 3, lineColor: 0x6fd3ff, fillColor: 0x1b2a5c, renderFill: true },
      },
    },
    scene: Demo,
  }));
  stage.say('matter.add.stack(…) + matter.add.chain(stack, …) + matter.add.worldConstraint(body, length, stiffness, { pointA })');
  return stage.dispose;
};

export default mount;
