// Math.RandomDataGenerator: the same seed gives the same numbers; state() saves and restores a position
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  class Seeded extends Phaser.Scene {
    private gfx!: Phaser.GameObjects.Graphics;
    private round = 0;
    private labels: Phaser.GameObjects.Text[] = [];
    create() {
      this.gfx = this.add.graphics();
      for (let i = 0; i < 3; i++) {
        this.labels.push(this.add.text(140 + i * 260, 510, '', { fontFamily: 'ui-monospace, monospace', fontSize: '20px', color: '#e6e9ef', align: 'center' }).setOrigin(0.5));
      }
      this.draw();
      this.time.addEvent({ delay: 2600, loop: true, callback: () => this.draw() });
    }
    private draw() {
      this.round++;
      const g = this.gfx.clear();
      const seeds = [`map-${this.round}`, `map-${this.round}`, `other-${this.round}`];
      seeds.forEach((seed, panel) => {
        // A private generator: Phaser.Math.RND itself is shared by the whole game.
        const rnd = new Phaser.Math.RandomDataGenerator([seed]);
        const x0 = 20 + panel * 260;
        g.lineStyle(2, 0x3d5a80).strokeRect(x0, 40, 240, 400);
        const pts: Phaser.Math.Vector2[] = [];
        for (let i = 0; i < 14; i++) pts.push(new Phaser.Math.Vector2(x0 + 12 + rnd.realInRange(0, 216), 52 + rnd.realInRange(0, 376)));
        g.lineStyle(2, 0x7dd3fc, 0.6).strokePoints(pts, false);
        pts.forEach((p) => g.fillStyle(rnd.pick([0xffd166, 0xef476f, 0x06d6a0, 0xffffff])).fillCircle(p.x, p.y, 7));
        this.labels[panel]!.setText(`seed '${seed}'\nnext frac ${rnd.frac().toFixed(4)}`);
      });
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scene: Seeded }));
  stage.say('new Phaser.Math.RandomDataGenerator([seed]): equal seeds, equal pictures');
  return stage.dispose;
};

export default mount;
