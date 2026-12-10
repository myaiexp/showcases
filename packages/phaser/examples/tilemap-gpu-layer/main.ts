// A 262144-tile map on one TilemapGPULayer, explored by a roaming camera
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
      const size = 512;
      const data: number[][] = [];
      for (let y = 0; y < size; y++) {
        const row: number[] = [];
        for (let x = 0; x < size; x++) {
          // Smooth hills of value noise built from a few sines, mapped to terrain bands.
          const v = Math.sin(x * 0.05) + Math.sin(y * 0.07) + Math.sin((x + y) * 0.03) + Math.sin(Math.hypot(x - 256, y - 256) * 0.06);
          row.push(v < -1.6 ? 3 : v < -1.1 ? 4 : v < 0.6 ? 0 : v < 1.4 ? 5 : v < 2.2 ? 2 : 7);
        }
        data.push(row);
      }
      const map = this.make.tilemap({ data, tileWidth: 32, tileHeight: 32 });
      const tileset = map.addTilesetImage('tiles', 'tiles', 32, 32, 0, 0)!;
      // The fifth argument asks for the GPU layer: one shader quad, one tileset, orthographic only.
      const layer = map.createLayer(0, tileset, 0, 0, true);
      void layer;

      const cam = this.cameras.main;
      this.events.on('update', (t: number) => {
        cam.setZoom(0.4 + (Math.sin(t / 3000) + 1) * 0.8);
        cam.centerOn(4096 + Math.cos(t / 4000) * 2500, 4096 + Math.sin(t / 5300) * 2500);
      });
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scene: Demo }));
  stage.say('map.createLayer(0, tileset, 0, 0, true): a TilemapGPULayer for 512 x 512 tiles');
  return stage.dispose;
};

export default mount;
