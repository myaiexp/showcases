// Tile queries: all tiles within a circle, and the tile under the pointer
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Move the pointer over the map.' });

  class Demo extends Phaser.Scene {
    private layer!: Phaser.Tilemaps.TilemapLayer;
    private ring!: Phaser.GameObjects.Arc;
    private info!: Phaser.GameObjects.Text;
    private lit: Phaser.Tilemaps.Tile[] = [];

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
      const data = Array.from({ length: 19 }, (_, y) => Array.from({ length: 25 }, (_, x) => ((x >> 2) + (y >> 2)) % 5));
      const map = this.make.tilemap({ data, tileWidth: 32, tileHeight: 32 });
      const tileset = map.addTilesetImage('tiles', 'tiles', 32, 32, 0, 0)!;
      this.layer = map.createLayer(0, tileset, 0, 0) as Phaser.Tilemaps.TilemapLayer;
      this.ring = this.add.circle(400, 300, 110).setStrokeStyle(3, 0xffffff);
      this.info = this.add.text(12, 10, '', { fontFamily: 'monospace', fontSize: '20px', color: '#fff', backgroundColor: '#000000aa' });

      if (stage.preview) {
        const ghost = stage.ghost(this.game);
        let t = 0;
        stage.every(33, () => ghost.move(400 + Math.cos((t += 0.03)) * 260, 300 + Math.sin(t * 1.3) * 170));
      }
    }

    override update() {
      const p = this.input.activePointer;
      this.ring.setPosition(p.x, p.y);
      this.lit.forEach((t) => (t.tint = 0xffffff));
      this.lit = this.layer.getTilesWithinShape(new Phaser.Geom.Circle(p.x, p.y, 110));
      this.lit.forEach((t) => {
        const d = Phaser.Math.Distance.Between(p.x, p.y, t.getCenterX(), t.getCenterY());
        const k = Math.round(255 - (d / 110) * 140);
        t.tint = Phaser.Display.Color.GetColor(255, k, k);
      });
      const under = this.layer.getTileAtWorldXY(p.x, p.y);
      this.info.setText(under ? 'tile (' + under.x + ', ' + under.y + ') index ' + under.index + '  |  ' + this.lit.length + ' in circle' : 'outside the map');
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scene: Demo }));
  stage.say('layer.getTilesWithinShape(new Phaser.Geom.Circle(x, y, 110)); layer.getTileAtWorldXY(x, y)');
  return stage.dispose;
};

export default mount;
