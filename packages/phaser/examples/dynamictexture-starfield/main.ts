// One procedural DynamicTexture shared by three tile sprites that scroll as parallax layers
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  class Demo extends Phaser.Scene {
    private layers: Phaser.GameObjects.TileSprite[] = [];

    create() {
      const g = this.add.graphics();
      g.fillStyle(0xffffff, 0.3).fillCircle(8, 8, 8);
      g.fillStyle(0xffffff, 1).fillCircle(8, 8, 3);
      g.generateTexture('star', 16, 16);
      g.destroy();

      // A transparent 512px tile holding random stars; it is keyed 'stars' in the Texture Manager.
      const dt = this.textures.addDynamicTexture('stars', 512, 512)!;
      const tints = [0xffffff, 0xcfe8ff, 0xffe9b0];
      for (let i = 0; i < 90; i++) {
        dt.stamp('star', undefined, Phaser.Math.Between(0, 512), Phaser.Math.Between(0, 512), {
          alpha: Phaser.Math.FloatBetween(0.3, 1),
          scale: Phaser.Math.FloatBetween(0.4, 1.3),
          tint: Phaser.Utils.Array.GetRandom(tints),
        });
      }
      dt.render();

      this.add.rectangle(400, 300, 800, 600, 0x050814);
      // Same texture key three times, each tile sprite scaled and scrolled differently.
      this.layers = [0.5, 1, 1.8].map((scale, i) => this.add.tileSprite(400, 300, 800, 600, 'stars').setTileScale(scale).setAlpha(0.5 + i * 0.25));
    }

    override update(_t: number, delta: number) {
      this.layers.forEach((l, i) => (l.tilePositionX += (delta / 1000) * (10 + i * 25)));
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scene: Demo }));
  stage.say("this.textures.addDynamicTexture('stars', 512, 512) filled with stamp(), used by three tile sprites");
  return stage.dispose;
};

export default mount;
