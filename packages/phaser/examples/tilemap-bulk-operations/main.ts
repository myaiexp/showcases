// Bulk tile operations, cycled on a timer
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
      const map = this.make.tilemap({ tileWidth: 32, tileHeight: 32, width: 25, height: 16 });
      const tileset = map.addTilesetImage('tiles', 'tiles', 32, 32, 0, 0)!;
      const layer = map.createBlankLayer('bulk', tileset, 0, 44, 25, 16)!;
      const label = this.add.text(400, 22, '', { fontFamily: 'monospace', fontSize: '22px', color: '#e6e9ef' }).setOrigin(0.5);

      const steps: [string, () => void][] = [
        ['fill(0)', () => layer.fill(0)],
        ['randomize(0, 0, 25, 16, [0, 4, 5])', () => layer.randomize(0, 0, 25, 16, [0, 4, 5])],
        ['weightedRandomize([{ index: 3, weight: 1 }, { index: 0, weight: 6 }])', () => layer.weightedRandomize([{ index: 3, weight: 1 }, { index: 0, weight: 6 }], 0, 0, 25, 16)],
        ['replaceByIndex(0, 7)', () => layer.replaceByIndex(0, 7)],
        ['fill(6, 8, 5, 9, 6)', () => layer.fill(6, 8, 5, 9, 6)],
        ['copy(8, 5, 9, 6, 0, 0)', () => layer.copy(8, 5, 9, 6, 0, 0)],
        ['shuffle(0, 0, 25, 16)', () => layer.shuffle(0, 0, 25, 16)],
      ];
      let i = 0;
      const next = () => {
        const [name, run] = steps[i++ % steps.length]!;
        label.setText(name).setFontSize(name.length > 48 ? 15 : 22);
        run();
      };
      next();
      stage.every(1500, next);
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scene: Demo }));
  stage.say('layer.fill / randomize / weightedRandomize / replaceByIndex / copy / shuffle');
  return stage.dispose;
};

export default mount;
