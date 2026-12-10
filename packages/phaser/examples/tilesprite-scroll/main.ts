// TileSprite: tilePositionX/Y scroll, tileScale and the v4 tileRotation, on one 64 px texture
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  class Tiles extends Phaser.Scene {
    private ground!: Phaser.GameObjects.TileSprite;
    private window!: Phaser.GameObjects.TileSprite;

    create() {
      const g = this.add.graphics();
      g.fillStyle(0x1d2b3f).fillRect(0, 0, 64, 64);
      g.fillStyle(0x2f4a6d).fillRect(0, 0, 32, 32).fillRect(32, 32, 32, 32);
      g.fillStyle(0xffd166).fillCircle(16, 16, 6);
      g.fillStyle(0xef476f).fillTriangle(40, 56, 56, 56, 48, 40);
      g.generateTexture('cell', 64, 64);
      g.destroy();

      this.ground = this.add.tileSprite(400, 300, 800, 600, 'cell');
      this.add.rectangle(400, 290, 388, 288, 0xffffff);
      this.window = this.add.tileSprite(400, 290, 380, 280, 'cell');
    }

    override update(time: number, delta: number) {
      this.ground.tilePositionX += delta * 0.05;
      this.ground.tilePositionY += delta * 0.025;
      this.window.tileRotation = time / 2500;
      this.window.tileScaleX = this.window.tileScaleY = 1 + 0.5 * Math.sin(time / 1200);
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scene: Tiles }));
  stage.say('tilePositionX/Y scroll the pattern; tileRotation and tileScale transform it');
  return stage.dispose;
};

export default mount;
