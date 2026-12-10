// Acceleration toward a pointer with drag and a speed cap
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Move the pointer: the ship accelerates toward it, and glides when it arrives.' });

  class Demo extends Phaser.Scene {
    private ship!: Phaser.Physics.Arcade.Image;
    private readout!: Phaser.GameObjects.Text;

    create() {
      const g = this.add.graphics();
      g.fillStyle(0xffd166).fillTriangle(0, 0, 44, 18, 0, 36);
      g.generateTexture('ship', 44, 36);
      g.destroy();
      this.ship = this.physics.add.image(400, 300, 'ship').setCollideWorldBounds(true).setBounce(0.5);
      this.ship.setDrag(250).setMaxVelocity(380);
      this.readout = this.add.text(16, 12, '', { fontFamily: 'monospace', fontSize: '22px', color: '#e6e9ef' });
      this.add.circle(0, 0, 8, 0xffffff, 0.5).setName('target');

      if (stage.preview) {
        const ghost = stage.ghost(this.game);
        let t = 0;
        stage.every(33, () => ghost.move(400 + Math.cos((t += 0.04)) * 300, 300 + Math.sin(t * 1.3) * 200));
      }
    }

    override update() {
      const p = this.input.activePointer;
      const target = this.children.getByName('target') as Phaser.GameObjects.Arc;
      target.setPosition(p.x, p.y);
      const dist = Phaser.Math.Distance.Between(this.ship.x, this.ship.y, p.x, p.y);
      if (dist > 30) {
        // Accelerate toward the target at 500 px/s^2; drag only applies once acceleration is zero.
        this.physics.accelerateTo(this.ship, p.x, p.y, 500);
        this.ship.rotation = Phaser.Math.Angle.Between(this.ship.x, this.ship.y, p.x, p.y);
      } else {
        this.ship.setAcceleration(0, 0);
      }
      const body = this.ship.body as Phaser.Physics.Arcade.Body;
      this.readout.setText('speed ' + Math.round(body.speed) + ' / max 380');
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, physics: { default: 'arcade', arcade: { debug: false } }, scene: Demo }));
  stage.say('physics.accelerateTo(ship, x, y, 500); ship.setDrag(250).setMaxVelocity(380)');
  return stage.dispose;
};

export default mount;
