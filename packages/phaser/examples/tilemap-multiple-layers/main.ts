// A slow background layer and a fast foreground layer of the same map
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  class Demo extends Phaser.Scene {
    create() {
      // Tileset strip drawn in code: 0 grass, 1 dirt, 2 stone, 3 water, 4 sand, 5 forest, 6 lava, 7 snow.
      const colors = [0x4f9d4f, 0x8a6a44, 0x6b7280, 0x2f6fb5, 0xd8c27a, 0x2f6b3a, 0xd9501e, 0xe8eef7];
      const tg = this.add.graphics();
      colors.forEach((c, i) => {
        tg.fillStyle(c).fillRect(i * 32, 0, 32, 32);
        tg.fillStyle(0x000000, 0.12).fillRect(i * 32, 0, 32, 2).fillRect(i * 32, 0, 2, 32);
        tg.fillStyle(0xffffff, 0.14).fillRect(i * 32 + 8, 9, 6, 4).fillRect(i * 32 + 19, 21, 7, 4);
      });
      tg.generateTexture('tiles', 256, 32);
      tg.destroy();
      const map = this.make.tilemap({ tileWidth: 32, tileHeight: 32, width: 60, height: 19 });
      const tileset = map.addTilesetImage('tiles', 'tiles', 32, 32, 0, 0)!;
      const far = map.createBlankLayer('far', tileset, 0, 0, 60, 19)!;
      const near = map.createBlankLayer('near', tileset, 0, 0, 60, 19)!;
      far.fill(3);
      far.randomize(0, 0, 60, 19, [3, 3, 3, 7]);
      far.setScrollFactor(0.3).setDepth(0).setAlpha(0.9);
      // The near layer is a ridge of tiles with gaps, scrolling at full speed.
      for (let x = 0; x < 60; x++) {
        const h = 11 + Math.round(Math.sin(x * 0.4) * 2);
        for (let y = h; y < 19; y++) near.putTileAt(y === h ? 0 : y < h + 2 ? 1 : 2, x, y);
      }
      near.setDepth(1);

      this.events.on('update', (t: number) => {
        this.cameras.main.scrollX = (Math.sin(t / 3500) + 1) * 500;
      });
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scene: Demo }));
  stage.say('far.setScrollFactor(0.3) and near.setScrollFactor(1): two layers, one map');
  return stage.dispose;
};

export default mount;
