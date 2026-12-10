// Category/mask filtering and a negative collision group
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  class Demo extends Phaser.Scene {
    create() {
      const g = this.add.graphics();
      g.fillStyle(0xffffff).fillCircle(14, 14, 14);
      g.generateTexture('ball', 28, 28);
      g.clear().fillStyle(0xffffff).fillRect(0, 0, 220, 16);
      g.generateTexture('shelf', 220, 16);
      g.destroy();

      const world = this.matter.world;
      const RED = world.nextCategory();
      const BLUE = world.nextCategory();
      const GHOST = world.nextGroup(true); // bodies sharing a negative group never collide

      const shelf = (x: number, y: number, color: number, cat: number) =>
        this.matter.add.image(x, y, 'shelf', undefined, { isStatic: true }).setTint(color).setCollisionCategory(cat);
      shelf(220, 300, 0xff6b6b, RED);
      shelf(580, 300, 0x6fd3ff, BLUE);
      shelf(400, 500, 0xffffff, RED | BLUE);

      const balls: Phaser.Physics.Matter.Image[] = [];
      const spawn = () => {
        const kind = Phaser.Math.Between(0, 2);
        const x = Phaser.Math.Between(150, 650);
        const b = this.matter.add.image(x, -20, 'ball', undefined, { shape: { type: 'circle', radius: 14 }, restitution: 0.3 });
        if (kind === 0) b.setTint(0xff6b6b).setCollidesWith([RED]);
        else if (kind === 1) b.setTint(0x6fd3ff).setCollidesWith([BLUE]);
        else b.setTint(0xcccccc).setCollisionGroup(GHOST).setAlpha(0.7);
        balls.push(b);
        if (balls.length > 45) balls.shift()!.destroy();
      };
      stage.every(300, spawn);
      this.add.text(400, 560, 'red balls rest on red, blue on blue, grey ones ignore each other', { fontFamily: 'monospace', fontSize: '16px', color: '#9aa4b2' }).setOrigin(0.5);
    }
  }

  stage.own(new Phaser.Game({
    ...stage.config,
    physics: { default: 'matter', matter: { gravity: { x: 0, y: 0.8 }, setBounds: { x: 0, y: -100, width: 800, height: 600 }, debug: false } },
    scene: Demo,
  }));
  stage.say('world.nextCategory(); ball.setCollidesWith([RED]); world.nextGroup(true) + setCollisionGroup()');
  return stage.dispose;
};

export default mount;
