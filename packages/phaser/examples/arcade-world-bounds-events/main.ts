// worldbounds events: flash the wall that was hit; the floor is open so balls fall out and are recycled
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  class Demo extends Phaser.Scene {
    create() {
      const g = this.add.graphics();
      g.fillStyle(0xffffff).fillCircle(20, 20, 20);
      g.fillStyle(0x000000, 0.18).fillCircle(26, 26, 10);
      g.generateTexture('ball', 40, 40);
      g.destroy();
      // Left, right and top collide; the bottom is open.
      this.physics.world.setBounds(40, 40, 720, 520, true, true, true, false);
      this.add.rectangle(400, 300, 720, 520).setStrokeStyle(2, 0x475569);
      const flash = (x: number, y: number, w: number, h: number) => {
        const r = this.add.rectangle(x, y, w, h, 0xffd166);
        this.tweens.add({ targets: r, alpha: 0, duration: 400, onComplete: () => r.destroy() });
      };
      const counts = this.add.text(400, 300, '', { fontFamily: 'monospace', fontSize: '24px', color: '#9aa4b2' }).setOrigin(0.5);
      let hits = 0;

      const balls = this.physics.add.group({ bounceX: 1, bounceY: 0.9, collideWorldBounds: true });
      for (let i = 0; i < 8; i++) {
        const b = balls.create(200 + i * 60, 120, 'ball') as Phaser.Physics.Arcade.Image;
        b.setScale(0.6).setTint(0x6fd3ff).setVelocity(Phaser.Math.Between(-300, 300), Phaser.Math.Between(-100, 100));
        (b.body as Phaser.Physics.Arcade.Body).onWorldBounds = true; // opt in to the event
      }
      this.physics.world.on('worldbounds', (body: Phaser.Physics.Arcade.Body, up: boolean, _down: boolean, left: boolean, right: boolean) => {
        hits++;
        if (up) flash(400, 40, 720, 8);
        if (left) flash(40, 300, 8, 520);
        if (right) flash(760, 300, 8, 520);
        counts.setText('wall hits: ' + hits);
        void body;
      });
      // Balls that fall out of the open bottom come back from the top.
      this.events.on('update', () => {
        balls.getChildren().forEach((c) => {
          const b = c as Phaser.Physics.Arcade.Image;
          if (b.y > 640) b.setPosition(Phaser.Math.Between(100, 700), 60).setVelocity(Phaser.Math.Between(-300, 300), 0);
        });
      });
    }
  }

  stage.own(new Phaser.Game({
    ...stage.config,
    physics: { default: 'arcade', arcade: { gravity: { x: 0, y: 500 } } },
    scene: Demo,
  }));
  stage.say("physics.world.setBounds(x, y, w, h, true, true, true, false); body.onWorldBounds = true; world.on('worldbounds')");
  return stage.dispose;
};

export default mount;
