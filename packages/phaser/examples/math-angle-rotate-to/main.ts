// Math.Angle.Between, Angle.RotateTo, Angle.ShortestBetween and Math.Distance.Between
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  class Turret extends Phaser.Scene {
    private barrel!: Phaser.GameObjects.Rectangle;
    private target!: Phaser.GameObjects.Arc;
    private ring!: Phaser.GameObjects.Arc;
    private readout!: Phaser.GameObjects.Text;
    private aim = 0;
    create() {
      this.ring = this.add.circle(400, 300, 250).setStrokeStyle(3, 0x3d5a80);
      this.add.circle(400, 300, 46, 0x3d5a80);
      this.barrel = this.add.rectangle(400, 300, 150, 26, 0xffd166).setOrigin(0.1, 0.5);
      this.target = this.add.circle(0, 0, 18, 0xef476f);
      this.readout = this.add.text(400, 510, '', { fontFamily: 'ui-monospace, monospace', fontSize: '24px', color: '#e6e9ef' }).setOrigin(0.5);
    }
    override update(time: number) {
      const t = time / 1000;
      this.target.setPosition(400 + Math.cos(t * 1.1) * 300, 290 + Math.sin(t * 1.7) * 200);
      const goal = Phaser.Math.Angle.Between(this.barrel.x, this.barrel.y, this.target.x, this.target.y);
      // RotateTo moves the current angle a fraction of the way along the shorter arc.
      this.aim = Phaser.Math.Angle.RotateTo(this.aim, goal, 0.06);
      this.barrel.setRotation(this.aim);
      const dist = Phaser.Math.Distance.Between(this.barrel.x, this.barrel.y, this.target.x, this.target.y);
      const inRange = dist < 250;
      this.ring.setStrokeStyle(3, inRange ? 0x06d6a0 : 0x3d5a80);
      this.target.setFillStyle(inRange ? 0xffffff : 0xef476f);
      const lag = Phaser.Math.Angle.ShortestBetween(Phaser.Math.RadToDeg(this.aim), Phaser.Math.RadToDeg(goal));
      this.readout.setText(`distance ${dist.toFixed(0)}  lag ${lag.toFixed(0)}°  ${inRange ? 'in range' : 'out of range'}`);
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scene: Turret }));
  stage.say('Angle.RotateTo(current, Angle.Between(x1, y1, x2, y2), 0.06); Distance.Between');
  return stage.dispose;
};

export default mount;
