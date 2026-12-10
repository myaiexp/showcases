// A blank layer you paint on with the pointer
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Click a palette tile at the bottom, then drag over the map to paint.' });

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
      const map = this.make.tilemap({ tileWidth: 32, tileHeight: 32, width: 25, height: 16 });
      const tileset = map.addTilesetImage('tiles', 'tiles', 32, 32, 0, 0)!;
      const layer = map.createBlankLayer('paint', tileset, 0, 0, 25, 16)!;
      layer.fill(0);

      let brush = 3;
      // Palette: one image per tile, using the strip's frames.
      const tex = this.textures.get('tiles');
      for (let i = 0; i < 8; i++) tex.add('t' + i, 0, i * 32, 0, 32, 32);
      const marks: Phaser.GameObjects.Rectangle[] = [];
      for (let i = 0; i < 8; i++) {
        const x = 240 + i * 40;
        const img = this.add.image(x, 556, 'tiles', 't' + i).setInteractive({ useHandCursor: true });
        const mark = this.add.rectangle(x, 556, 36, 36).setStrokeStyle(3, 0xffffff, i === brush ? 1 : 0);
        marks.push(mark);
        img.on('pointerdown', () => {
          brush = i;
          marks.forEach((m, j) => m.setStrokeStyle(3, 0xffffff, j === i ? 1 : 0));
        });
      }

      const paint = (p: Phaser.Input.Pointer) => {
        if (p.isDown && p.y < 512) layer.putTileAtWorldXY(brush, p.worldX, p.worldY);
      };
      this.input.on('pointerdown', paint);
      this.input.on('pointermove', paint);

      if (stage.preview) {
        const ghost = stage.ghost(this.game);
        stage.play(async () => {
          for (;;) {
            layer.fill(0);
            for (let k = 0; k < 4; k++) {
              brush = [3, 4, 5, 6][k]!;
              const r = 200 - k * 45;
              const pts = Array.from({ length: 9 }, (_, i) => ({ x: 400 + Math.cos(i * 0.8) * r, y: 250 + Math.sin(i * 0.8) * r * 0.7 }));
              for (let i = 0; i < pts.length - 1; i++) await ghost.drag(pts[i]!, pts[i + 1]!, 250);
            }
            await stage.wait(1200);
          }
        });
      }
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scene: Demo }));
  stage.say('map.createBlankLayer(name, tileset, x, y, w, h); layer.putTileAtWorldXY(index, x, y)');
  return stage.dispose;
};

export default mount;
