// Query bodies inside a circle that follows the pointer
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Move the pointer: balls inside the ring light up.' });

  class Demo extends Phaser.Scene {
    private balls: Phaser.Physics.Arcade.Image[] = [];
    private ring!: Phaser.GameObjects.Arc;
    private count!: Phaser.GameObjects.Text;

    create() {
      const g = this.add.graphics();
      g.fillStyle(0xffffff).fillCircle(20, 20, 20);
      g.fillStyle(0x000000, 0.18).fillCircle(26, 26, 10);
      g.generateTexture('ball', 40, 40);
      g.destroy();
      for (let i = 0; i < 40; i++) {
        const b = this.physics.add.image(Phaser.Math.Between(40, 760), Phaser.Math.Between(40, 560), 'ball').setScale(0.6);
        b.setBounce(1).setCollideWorldBounds(true).setVelocity(Phaser.Math.Between(-150, 150), Phaser.Math.Between(-150, 150));
        this.balls.push(b);
      }
      this.ring = this.add.circle(400, 300, 110).setStrokeStyle(3, 0xffffff, 0.8);
      this.count = this.add.text(16, 12, '', { fontFamily: 'monospace', fontSize: '24px', color: '#e6e9ef' });

      if (stage.preview) {
        const ghost = stage.ghost(this.game);
        let t = 0;
        stage.every(33, () => ghost.move(400 + Math.cos((t += 0.03)) * 280, 300 + Math.sin(t * 1.4) * 180));
      }
    }

    override update() {
      const p = this.input.activePointer;
      this.ring.setPosition(p.x, p.y);
      const inside = this.physics.overlapCirc(p.x, p.y, 110, true, false) as Phaser.Physics.Arcade.Body[];
      const set = new Set(inside.map((b) => b.gameObject));
      this.balls.forEach((b) => b.setTint(set.has(b) ? 0xffd166 : 0x4b6cb7));
      this.count.setText('inside: ' + inside.length);
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, physics: { default: 'arcade', arcade: { debug: false } }, scene: Demo }));
  stage.say('physics.overlapCirc(x, y, radius, includeDynamic, includeStatic) returns the bodies inside');
  return stage.dispose;
};

export default mount;
