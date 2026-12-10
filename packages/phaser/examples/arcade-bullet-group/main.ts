// A bullet pool: group.get reuses bodies, velocityFromRotation aims them
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Move the pointer to aim; click to fire. The turret also fires on its own.' });

  class Demo extends Phaser.Scene {
    private bullets!: Phaser.Physics.Arcade.Group;
    private turret!: Phaser.GameObjects.Rectangle;
    private pool!: Phaser.GameObjects.Text;

    create() {
      const g = this.add.graphics();
      g.fillStyle(0xffffff).fillCircle(20, 20, 20);
      g.fillStyle(0x000000, 0.18).fillCircle(26, 26, 10);
      g.generateTexture('ball', 40, 40);
      g.destroy();
      this.turret = this.add.rectangle(400, 300, 70, 26, 0xffd166).setStrokeStyle(3, 0xffffff);
      this.add.circle(400, 300, 28, 0x3b4a66);
      this.bullets = this.physics.add.group({ defaultKey: 'ball', maxSize: 12, allowGravity: false });
      this.pool = this.add.text(16, 12, '', { fontFamily: 'monospace', fontSize: '22px', color: '#e6e9ef' });

      const fire = () => {
        // get() returns an inactive member when the pool is full, or null at maxSize with none free.
        const b = this.bullets.get(400, 300) as Phaser.Physics.Arcade.Image | null;
        if (!b) return;
        b.enableBody(true, 400, 300, true, true).setScale(0.35).setTint(0x6fd3ff);
        this.physics.velocityFromRotation(this.turret.rotation, 520, (b.body as Phaser.Physics.Arcade.Body).velocity);
      };
      this.input.on('pointerdown', fire);
      this.time.addEvent({ delay: 220, loop: true, callback: fire });

      if (stage.preview) {
        const ghost = stage.ghost(this.game);
        let t = 0;
        stage.every(33, () => ghost.move(400 + Math.cos((t += 0.03)) * 300, 300 + Math.sin(t) * 250));
      }
    }

    override update() {
      const p = this.input.activePointer;
      this.turret.setRotation(Phaser.Math.Angle.Between(400, 300, p.x, p.y));
      let live = 0;
      this.bullets.getChildren().forEach((c) => {
        const b = c as Phaser.Physics.Arcade.Image;
        if (!b.active) return;
        live++;
        if (b.x < -20 || b.x > 820 || b.y < -20 || b.y > 620) b.disableBody(true, true);
      });
      this.pool.setText('bullets in flight: ' + live + ' / 12');
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, physics: { default: 'arcade', arcade: { debug: false } }, scene: Demo }));
  stage.say('physics.add.group({ maxSize: 12 }); group.get(); bullet.disableBody(true, true) returns it to the pool');
  return stage.dispose;
};

export default mount;
