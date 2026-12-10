// Demolition: a Matter wrecking ball on a world constraint swings into a tower of crates
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const ANCHOR = { x: 230, y: 30 };
const CHAIN = 360;
const TINTS = [0xd98c4a, 0xc9763a, 0xe8a25e];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Drag the ball or any crate. The tower rebuilds every few seconds.' });

  class Site extends Phaser.Scene {
    ball!: Phaser.Physics.Matter.Image;
    chain!: Phaser.GameObjects.Graphics;

    create() {
      const g = this.add.graphics();
      g.fillStyle(0xffffff).fillRect(0, 0, 40, 40).lineStyle(3, 0x000000, 0.35).strokeRect(2, 2, 36, 36);
      g.lineBetween(4, 4, 36, 36);
      g.generateTexture('crate', 40, 40);
      g.clear().fillStyle(0x3a3f4b).fillCircle(34, 34, 34).fillStyle(0x6b7280).fillCircle(24, 22, 10);
      g.generateTexture('ball', 68, 68);
      g.destroy();

      // Walls and floor around the 800×600 world.
      this.matter.world.setBounds(0, 0, 800, 600);

      // The tower: 5 × 8 crates, each a Matter image with the default rectangle body.
      for (let row = 0; row < 8; row++) {
        for (let col = 0; col < 5; col++) {
          this.matter.add
            .image(450 + col * 41, 580 - row * 41, 'crate', undefined, { friction: 0.6 })
            .setTint(Phaser.Utils.Array.GetRandom(TINTS));
        }
      }

      // The ball: a heavy circle body, hung from a fixed point by a world constraint.
      const start = Phaser.Math.DegToRad(-62);
      this.ball = this.matter.add.image(
        ANCHOR.x + Math.sin(start) * CHAIN,
        ANCHOR.y + Math.cos(start) * CHAIN,
        'ball',
        undefined,
        { shape: { type: 'circle', radius: 34 }, density: 0.05, frictionAir: 0.002 },
      );
      this.matter.add.worldConstraint(this.ball.body as MatterJS.BodyType, CHAIN, 1, { pointA: ANCHOR });
      this.chain = this.add.graphics();

      // Click-and-drag for every body.
      this.matter.add.mouseSpring({ stiffness: 0.2, damping: 0.1 });

      this.time.delayedCall(7000, () => this.cameras.main.fadeOut(400));
      this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => this.scene.restart());
      this.cameras.main.fadeIn(300);
    }

    override update() {
      this.chain.clear().lineStyle(4, 0x9ca3af).lineBetween(ANCHOR.x, ANCHOR.y, this.ball.x, this.ball.y);
      this.chain.fillStyle(0x9ca3af).fillCircle(ANCHOR.x, ANCHOR.y, 7);
    }
  }

  stage.own(
    new Phaser.Game({
      ...stage.config,
      physics: { default: 'matter', matter: { gravity: { x: 0, y: 1 } } },
      scene: Site,
    }),
  );
  stage.say('matter.add.image crates, a circle body on matter.add.worldConstraint, mouseSpring');
  return stage.dispose;
};

export default mount;
