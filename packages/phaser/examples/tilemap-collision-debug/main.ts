// Arcade colliders against a tilemap layer, with collision tiles highlighted by renderDebug
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const MAP = [
  '2222222222222222222222222',
  '2111111111111111111111112',
  '2122222222221222222222212',
  '2111111111111111111111112',
  '2221222222222222222221222',
  '2111111111111122211111112',
  '2122212222212111112221222',
  '2111111111111111111111112',
  '2222222222222222222222222',
];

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
      const data = MAP.map((row) => [...row].map(Number));
      const map = this.make.tilemap({ data, tileWidth: 32, tileHeight: 32 });
      const tileset = map.addTilesetImage('tiles', 'tiles', 32, 32, 0, 0)!;
      const layer = map.createLayer(0, tileset, 0, 156) as Phaser.Tilemaps.TilemapLayer;
      layer.setCollision(2); // index 2 (stone) is solid

      const debug = this.add.graphics().setAlpha(0.6);
      layer.renderDebug(debug, { tileColor: null, collidingTileColor: new Phaser.Display.Color(255, 107, 107, 180) });

      const g = this.add.graphics();
      g.fillStyle(0xffffff).fillCircle(10, 10, 10);
      g.generateTexture('ball', 20, 20);
      g.destroy();
      const balls = this.physics.add.group({ bounceX: 0.6, bounceY: 0.6, collideWorldBounds: true });
      for (let i = 0; i < 10; i++) {
        const b = balls.create(100 + i * 60, 200, 'ball') as Phaser.Physics.Arcade.Image;
        b.setTint([0xffd166, 0x6fd3ff, 0xff6b6b][i % 3]!).setVelocity(Phaser.Math.Between(-150, 150), 0).setCircle(10);
      }
      this.physics.add.collider(balls, layer);
    }
  }

  stage.own(new Phaser.Game({
    ...stage.config,
    physics: { default: 'arcade', arcade: { gravity: { x: 0, y: 500 } } },
    scene: Demo,
  }));
  stage.say('layer.setCollision(2); physics.add.collider(balls, layer); layer.renderDebug(graphics, { … })');
  return stage.dispose;
};

export default mount;
