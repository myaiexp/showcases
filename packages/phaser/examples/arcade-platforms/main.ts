// A bot that patrols static platforms: collider, blocked.down for jumps, world bounds
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The runner patrols by itself. Click to give it a nudge upward.' });

  class Demo extends Phaser.Scene {
    private runner!: Phaser.Physics.Arcade.Image;
    private dir = 1;

    create() {
      const g = this.add.graphics();
      g.fillStyle(0x3b4a66).fillRect(0, 0, 200, 24);
      g.generateTexture('ledge', 200, 24);
      g.clear().fillStyle(0xffd166).fillRoundedRect(0, 0, 36, 48, 8);
      g.fillStyle(0x0f131a).fillRect(22, 12, 6, 6);
      g.generateTexture('runner', 36, 48);
      g.destroy();

      const platforms = this.physics.add.staticGroup();
      platforms.create(400, 580, 'ledge').setScale(4, 1).refreshBody();
      platforms.create(160, 440, 'ledge');
      platforms.create(640, 440, 'ledge');
      platforms.create(400, 300, 'ledge');
      platforms.create(130, 170, 'ledge');
      platforms.create(670, 170, 'ledge');

      this.runner = this.physics.add.image(400, 200, 'runner').setCollideWorldBounds(true).setBounce(0.05);
      this.physics.add.collider(this.runner, platforms);
      this.input.on('pointerdown', () => this.runner.setVelocityY(-520));
    }

    override update(time: number) {
      const body = this.runner.body as Phaser.Physics.Arcade.Body;
      if (body.blocked.left || body.blocked.right || body.x < 4 || body.right > 796) this.dir *= -1;
      this.runner.setVelocityX(this.dir * 170);
      this.runner.setFlipX(this.dir < 0);
      // Jump on a rhythm whenever standing on something.
      if (body.blocked.down && Math.floor(time / 1700) !== Math.floor((time - 16) / 1700)) this.runner.setVelocityY(-560);
    }
  }

  stage.own(new Phaser.Game({
    ...stage.config,
    physics: { default: 'arcade', arcade: { gravity: { x: 0, y: 900 } } },
    scene: Demo,
  }));
  stage.say('physics.add.staticGroup() + physics.add.collider(runner, platforms); body.blocked.down');
  return stage.dispose;
};

export default mount;
