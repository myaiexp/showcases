// A trigger zone: sensor bodies report overlaps through world collision events but do not push back
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  class Demo extends Phaser.Scene {
    create() {
      const g = this.add.graphics();
      g.fillStyle(0xffffff).fillCircle(16, 16, 16);
      g.generateTexture('ball', 32, 32);
      g.destroy();

      const zone = this.matter.add.rectangle(400, 330, 320, 140, { isStatic: true, isSensor: true, label: 'zone' });
      const glow = this.add.rectangle(400, 330, 320, 140, 0xffd166, 0).setStrokeStyle(3, 0xffd166);
      const text = this.add.text(400, 330, '0 inside', { fontFamily: 'monospace', fontSize: '30px', color: '#ffd166' }).setOrigin(0.5);
      this.matter.add.rectangle(400, 590, 700, 30, { isStatic: true });

      type Pair = { bodyA: MatterJS.BodyType; bodyB: MatterJS.BodyType };
      const inside = new Set<MatterJS.BodyType>();
      const other = (pair: Pair) => (pair.bodyA === zone ? pair.bodyB : pair.bodyA);
      this.matter.world.on('collisionstart', (e: { pairs: Pair[] }) => {
        e.pairs.filter((p) => p.bodyA === zone || p.bodyB === zone).forEach((p) => inside.add(other(p)));
      });
      this.matter.world.on('collisionend', (e: { pairs: Pair[] }) => {
        e.pairs.filter((p) => p.bodyA === zone || p.bodyB === zone).forEach((p) => inside.delete(other(p)));
      });
      this.events.on('update', () => {
        // Bodies destroyed while inside never send collisionend.
        inside.forEach((b) => !(b.gameObject as Phaser.GameObjects.GameObject | null)?.active && inside.delete(b));
        glow.setFillStyle(0xffd166, inside.size ? 0.25 : 0);
        text.setText(inside.size + ' inside');
      });

      const colors = [0xff6b6b, 0x6fd3ff, 0x9be58a, 0xc08bff];
      const balls: Phaser.Physics.Matter.Image[] = [];
      stage.every(350, () => {
        const b = this.matter.add.image(Phaser.Math.Between(260, 540), -20, 'ball', undefined, { shape: { type: 'circle', radius: 16 }, restitution: 0.5 });
        balls.push(b.setTint(Phaser.Utils.Array.GetRandom(colors)));
        if (balls.length > 40) balls.shift()!.destroy();
      });
    }
  }

  stage.own(new Phaser.Game({
    ...stage.config,
    physics: { default: 'matter', matter: { gravity: { x: 0, y: 0.6 }, setBounds: { x: 0, y: -100, width: 800, height: 700 }, debug: false } },
    scene: Demo,
  }));
  stage.say("matter.add.rectangle(x, y, w, h, { isSensor: true }) and matter.world.on('collisionstart' | 'collisionend')");
  return stage.dispose;
};

export default mount;
