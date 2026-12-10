// Basics: textures.createCanvas frames, anims.generateFrameNumbers, anims.create, sprite.play
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { BLOB_FRAMES, makeBlobSheet } from './blob-sheet.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  class Basics extends Phaser.Scene {
    create() {
      makeBlobSheet(this, 'blob');
      // One animation per frame range of the same sheet.
      (Object.keys(BLOB_FRAMES) as (keyof typeof BLOB_FRAMES)[]).forEach((name) => {
        const [start, end] = BLOB_FRAMES[name];
        this.anims.create({
          key: name,
          frames: this.anims.generateFrameNumbers('blob', { start, end }),
          frameRate: 8,
          repeat: -1,
        });
      });
      (['idle', 'run', 'attack'] as const).forEach((name, i) => {
        const x = 160 + i * 240;
        this.add.sprite(x, 250, 'blob').setScale(3).play(name);
        this.add.text(x, 400, `play('${name}')`, { fontFamily: 'ui-monospace, monospace', fontSize: '28px', color: '#e6e9ef' }).setOrigin(0.5);
      });
      // A row of the sheet's raw frames for reference, with a custom frame order below.
      this.anims.create({ key: 'pingpong', frames: this.anims.generateFrameNumbers('blob', { frames: [0, 1, 2, 3, 2, 1] }), frameRate: 10, repeat: -1 });
      this.add.sprite(400, 500, 'blob').setScale(1.4).play('pingpong');
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scene: Basics }));
  stage.say('anims.create({ key, frames: generateFrameNumbers(…), frameRate, repeat })');
  return stage.dispose;
};

export default mount;
