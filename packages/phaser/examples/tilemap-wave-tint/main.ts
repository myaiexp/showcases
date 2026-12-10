// Per-tile tint and alpha driven by a wave
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  class Demo extends Phaser.Scene {
    private layer!: Phaser.Tilemaps.TilemapLayer;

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
      const data = Array.from({ length: 19 }, (_, y) => Array.from({ length: 25 }, (_, x) => (x + y) % 8));
      const map = this.make.tilemap({ data, tileWidth: 32, tileHeight: 32 });
      const tileset = map.addTilesetImage('tiles', 'tiles', 32, 32, 0, 0)!;
      this.layer = map.createLayer(0, tileset, 0, 0) as Phaser.Tilemaps.TilemapLayer;
    }

    override update(time: number) {
      const t = time / 600;
      this.layer.forEachTile((tile) => {
        const w = Math.sin(tile.x * 0.5 + t) * Math.cos(tile.y * 0.4 - t * 0.7);
        const k = Math.round(150 + w * 105);
        tile.tint = Phaser.Display.Color.GetColor(k, 255 - Math.abs(w) * 90, 255 - k / 2);
        tile.alpha = 0.7 + w * 0.3;
      });
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scene: Demo }));
  stage.say('layer.forEachTile((tile) => { tile.tint = …; tile.alpha = … }) every frame');
  return stage.dispose;
};

export default mount;
