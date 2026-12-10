// Blitter: 600 bobs from blitter.create(), moved by writing bob.x and bob.y
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const N = 600;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  class Bobs extends Phaser.Scene {
    private bobs: Phaser.GameObjects.Bob[] = [];
    private vx: number[] = [];
    private vy: number[] = [];

    create() {
      const g = this.add.graphics();
      g.fillStyle(0xffffff, 0.35).fillCircle(10, 10, 10);
      g.fillStyle(0xffffff).fillCircle(10, 10, 6);
      g.generateTexture('bit', 20, 20);
      g.destroy();

      const blitter = this.add.blitter(0, 0, 'bit').setBlendMode(Phaser.BlendModes.ADD);
      for (let i = 0; i < N; i++) {
        this.bobs.push(blitter.create(Phaser.Math.Between(0, 780), Phaser.Math.Between(0, 580)));
        this.vx.push(Phaser.Math.FloatBetween(-3, 3));
        this.vy.push(Phaser.Math.FloatBetween(-3, 3));
      }
    }

    override update() {
      this.bobs.forEach((b, i) => {
        b.x += this.vx[i]!;
        b.y += this.vy[i]!;
        if (b.x < 0 || b.x > 780) this.vx[i] = -this.vx[i]!;
        if (b.y < 0 || b.y > 580) this.vy[i] = -this.vy[i]!;
      });
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scene: Bobs }));
  stage.say('add.blitter + blitter.create(x, y): 600 bobs, one batch');
  return stage.dispose;
};

export default mount;
