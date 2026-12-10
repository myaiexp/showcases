// Tiles from a 2D array and a tileset texture drawn in code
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
      // 25 columns by 19 rows: grass, a winding river with sand banks, a few trees.
      const data: number[][] = [];
      for (let y = 0; y < 19; y++) {
        const row: number[] = [];
        for (let x = 0; x < 25; x++) {
          const river = 9 + Math.round(Math.sin(x * 0.45) * 3);
          const d = Math.abs(y - river);
          row.push(d <= 1 ? 3 : d === 2 ? 4 : (x * 7 + y * 13) % 11 === 0 ? 5 : 0);
        }
        data.push(row);
      }
      const map = this.make.tilemap({ data, tileWidth: 32, tileHeight: 32 });
      const tileset = map.addTilesetImage('tiles', 'tiles', 32, 32, 0, 0)!;
      map.createLayer(0, tileset, 0, 0);
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scene: Demo }));
  stage.say("this.make.tilemap({ data, tileWidth: 32, tileHeight: 32 }); map.createLayer(0, tileset)");
  return stage.dispose;
};

export default mount;
