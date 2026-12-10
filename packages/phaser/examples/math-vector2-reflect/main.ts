// Vector2: setToPolar, clone, normalize, reflect(normal), dot(), angle(), length()
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  class Vectors extends Phaser.Scene {
    private gfx!: Phaser.GameObjects.Graphics;
    private readout!: Phaser.GameObjects.Text;
    create() {
      this.gfx = this.add.graphics();
      this.readout = this.add.text(40, 440, '', { fontFamily: 'ui-monospace, monospace', fontSize: '26px', color: '#e6e9ef', lineSpacing: 6 });
    }
    private arrow(g: Phaser.GameObjects.Graphics, from: Phaser.Math.Vector2, v: Phaser.Math.Vector2, color: number) {
      const to = from.clone().add(v);
      g.lineStyle(6, color).lineBetween(from.x, from.y, to.x, to.y);
      const back = v.clone().normalize().scale(-22);
      const left = back.clone().rotate(0.45);
      const right = back.clone().rotate(-0.45);
      g.fillStyle(color).fillTriangle(to.x, to.y, to.x + left.x, to.y + left.y, to.x + right.x, to.y + right.y);
    }
    override update(time: number) {
      const t = time / 1000;
      const origin = new Phaser.Math.Vector2(400, 300);
      // A wall along the bottom of the picture: its normal points straight up.
      const wallNormal = new Phaser.Math.Vector2(0, -1);
      // The incoming vector sweeps through the lower-left half of the compass.
      const incoming = new Phaser.Math.Vector2().setToPolar(Math.PI * (0.2 + 0.6 * ((Math.sin(t * 0.8) + 1) / 2)) + 0.0, 190);
      const reflected = incoming.clone().reflect(wallNormal);
      const g = this.gfx.clear();
      g.lineStyle(8, 0x6b7a90).lineBetween(100, 300, 700, 300);
      this.arrow(g, origin.clone().subtract(incoming), incoming, 0x7dd3fc);
      this.arrow(g, origin, wallNormal.clone().scale(110), 0x06d6a0);
      this.arrow(g, origin, reflected, 0xef476f);
      this.readout.setText(
        [
          `incoming  angle ${Phaser.Math.RadToDeg(incoming.angle()).toFixed(0)}°  length ${incoming.length().toFixed(0)}`,
          `reflected angle ${Phaser.Math.RadToDeg(reflected.angle()).toFixed(0)}°  (reflect(normal))`,
          `incoming.dot(normal) = ${incoming.dot(wallNormal).toFixed(0)}`,
        ].join('\n'),
      );
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scene: Vectors }));
  stage.say('new Vector2().setToPolar(angle, length); v.clone().reflect(normal); v.dot(n)');
  return stage.dispose;
};

export default mount;
