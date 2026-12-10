// matter.add.car: a vehicle composite, driven by setting its wheels' angular velocity
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  class Demo extends Phaser.Scene {
    private wheels: MatterJS.BodyType[] = [];
    private chassis!: MatterJS.BodyType;
    private dir = 1;

    create() {
      // Rolling hills made of static rectangles.
      for (let i = 0; i < 14; i++) {
        const x = i * 70;
        const y = 540 - Math.sin(i * 0.7) * 25;
        this.matter.add.rectangle(x, y, 110, 30, { isStatic: true, angle: Math.cos(i * 0.7) * 0.4, friction: 1 });
      }
            const car = this.matter.add.car(120, 380, 130, 28, 26);
      // The car composite holds the chassis first and then the two wheels.
      this.chassis = car.bodies[0]!;
      this.wheels = car.bodies.slice(1);
      this.matter.world.setBounds(0, -300, 800, 1000);
    }

    override update() {
      // Drive back and forth between the two ends of the hills.
      if (this.chassis.position.x > 680) this.dir = -1;
      else if (this.chassis.position.x < 120) this.dir = 1;
      this.wheels.forEach((w) => this.matter.body.setAngularVelocity(w, 0.2 * this.dir));
    }
  }

  stage.own(new Phaser.Game({
    ...stage.config,
    physics: {
      default: 'matter',
      matter: { gravity: { x: 0, y: 1 }, debug: { renderFill: true, fillColor: 0x25385f, lineColor: 0xffd166, staticFillColor: 0x334155, showJoint: true } },
    },
    scene: Demo,
  }));
  stage.say('matter.add.car(x, y, width, height, wheelSize); matter.body.setAngularVelocity(wheel, 0.2)');
  return stage.dispose;
};

export default mount;
