// Thrust along the body's angle; the card flies a looping route on its own
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Click the game, then use Left / Right to turn and Up to thrust.' });

  class Demo extends Phaser.Scene {
    private ship!: Phaser.Physics.Matter.Image;
    private keys?: Phaser.Types.Input.Keyboard.CursorKeys;

    create() {
      const g = this.add.graphics();
      g.fillStyle(0xffd166).fillTriangle(0, 0, 46, 18, 0, 36);
      g.generateTexture('ship', 46, 36);
      g.destroy();
      this.ship = this.matter.add.image(400, 300, 'ship');
      this.ship.setFrictionAir(0.04).setFixedRotation().setBounce(0.6);
      this.keys = stage.preview ? undefined : this.input.keyboard!.createCursorKeys();
      this.matter.world.setBounds(0, 0, 800, 600);
    }

    override update(time: number) {
      let turn = 0;
      let push = false;
      if (this.keys) {
        turn = (this.keys.right.isDown ? 1 : 0) - (this.keys.left.isDown ? 1 : 0);
        push = this.keys.up.isDown;
      } else {
        // Scripted pilot: keep turning and burn in bursts.
        turn = Math.sin(time / 1300) > 0 ? 1 : -0.4;
        push = Math.sin(time / 420) > -0.2;
      }
      this.ship.setAngularVelocity(turn * 0.07);
      if (push) this.ship.thrust(0.004);
    }
  }

  stage.own(new Phaser.Game({
    ...stage.config,
    physics: { default: 'matter', matter: { gravity: { x: 0, y: 0 }, debug: false } },
    scene: Demo,
  }));
  stage.say('ship.thrust(0.004); ship.setAngularVelocity(0.07); ship.setFrictionAir(0.04)');
  return stage.dispose;
};

export default mount;
