// A pool of rising sparks: no object is ever destroyed, only reused
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Click to release a burst of sparks; the pool never exceeds 25.' });

  class Demo extends Phaser.Scene {
    private pool!: Phaser.GameObjects.Group;
    private stats!: Phaser.GameObjects.Text;

    create() {
      const g = this.add.graphics();
      g.fillStyle(0xffffff).fillCircle(16, 16, 16);
      g.fillStyle(0x000000, 0.2).fillCircle(21, 21, 8);
      g.generateTexture('dot', 32, 32);
      g.destroy();
      this.pool = this.add.group({ defaultKey: 'dot', maxSize: 25 });
      this.stats = this.add.text(16, 12, '', { fontFamily: 'monospace', fontSize: '24px', color: '#e6e9ef', lineSpacing: 6 });

      const emit = (x: number, y: number) => {
        // get() reuses an inactive member, creates one while under maxSize, and returns null once the pool is exhausted.
        const spark = this.pool.get(x, y) as Phaser.GameObjects.Image | null;
        if (!spark) return;
        spark.setActive(true).setVisible(true).setPosition(x, y).setAlpha(1).setScale(0.8).setTint(Phaser.Math.Between(0x6f, 0xff) * 0x10000 + 0xd3ff);
        this.tweens.add({
          targets: spark,
          y: y - Phaser.Math.Between(120, 260),
          x: x + Phaser.Math.Between(-80, 80),
          alpha: 0,
          scale: 0.2,
          duration: Phaser.Math.Between(900, 1500),
          onComplete: () => this.pool.killAndHide(spark),
        });
      };
      stage.every(110, () => emit(Phaser.Math.Between(120, 680), 520));
      this.input.on('pointerdown', (p: Phaser.Input.Pointer) => {
        for (let i = 0; i < 12; i++) emit(p.x + Phaser.Math.Between(-30, 30), p.y);
      });
    }

    override update() {
      this.stats.setText([
        'active ' + this.pool.countActive(true),
        'free   ' + this.pool.getTotalFree(),
        'made   ' + this.pool.getLength() + ' / 25',
      ]);
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scene: Demo }));
  stage.say('add.group({ defaultKey, maxSize: 25 }); group.get(x, y); group.killAndHide(sprite)');
  return stage.dispose;
};

export default mount;
