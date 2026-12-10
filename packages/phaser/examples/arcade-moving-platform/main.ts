// A moving immovable platform that carries crates with friction
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  class Demo extends Phaser.Scene {
    private lift!: Phaser.Physics.Arcade.Image;

    create() {
      const g = this.add.graphics();
      g.fillStyle(0x4b5563).fillRect(0, 0, 320, 24);
      g.generateTexture('slab', 320, 24);
      g.clear().fillStyle(0xffd166).fillRect(0, 0, 56, 56).lineStyle(4, 0x8a6a1f).strokeRect(2, 2, 52, 52);
      g.generateTexture('crate', 56, 56);
      g.destroy();

      this.add.rectangle(400, 590, 800, 20, 0x2b3a67);
      this.physics.world.setBounds(0, 0, 800, 600);
      this.lift = this.physics.add.image(400, 420, 'slab').setImmovable(true);
      const body = this.lift.body as Phaser.Physics.Arcade.Body;
      body.allowGravity = false;
      body.setFriction(1, 1);

      const crates = this.physics.add.group({ bounceX: 0, collideWorldBounds: true });
      [330, 400, 470].forEach((x, i) => {
        const c = crates.create(x, 330, 'crate') as Phaser.Physics.Arcade.Image;
        c.setTint([0xff6b6b, 0xffd166, 0x6fd3ff][i]!);
        if (i === 2) c.setPushable(false).setTint(0x9be58a);
      });
      this.physics.add.collider(crates, this.lift);
      this.physics.add.collider(crates, crates);

      // Move the platform with velocity (not by setting x) so friction can carry riders.
      this.lift.setVelocityX(120);
      this.events.on('update', () => {
        if (this.lift.x > 600) this.lift.setVelocityX(-120);
        else if (this.lift.x < 200) this.lift.setVelocityX(120);
      });
    }
  }

  stage.own(new Phaser.Game({
    ...stage.config,
    physics: { default: 'arcade', arcade: { gravity: { x: 0, y: 800 } } },
    scene: Demo,
  }));
  stage.say('platform.setImmovable(true) with body.setFriction(1, 1); green crate: setPushable(false)');
  return stage.dispose;
};

export default mount;
