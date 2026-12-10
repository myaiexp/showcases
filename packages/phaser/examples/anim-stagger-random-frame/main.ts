// staggerPlay(key, sprites, ms) and an animation created with randomFrame: true
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { makeBlobSheet } from './blob-sheet.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  class Crowd extends Phaser.Scene {
    create() {
      makeBlobSheet(this, 'blob');
      this.anims.create({ key: 'run', frames: this.anims.generateFrameNumbers('blob', { start: 4, end: 7 }), frameRate: 6, repeat: -1 });
      this.anims.create({ key: 'idle-random', frames: this.anims.generateFrameNumbers('blob', { start: 0, end: 3 }), frameRate: 6, repeat: -1, randomFrame: true });

      const top = Array.from({ length: 8 }, (_, i) => this.add.sprite(70 + i * 94, 150, 'blob').setScale(1.4));
      this.add.text(400, 40, 'staggerPlay("run", sprites, 120)', { fontFamily: 'ui-monospace, monospace', fontSize: '26px', color: '#9aa6bd' }).setOrigin(0.5);
      this.add.text(400, 280, 'randomFrame: true', { fontFamily: 'ui-monospace, monospace', fontSize: '26px', color: '#9aa6bd' }).setOrigin(0.5);
      // Sprites show their first frame until the staggered play reaches them.
      this.anims.staggerPlay('run', top, 120);

      for (let i = 0; i < 8; i++) this.add.sprite(70 + i * 94, 390, 'blob').setScale(1.4).play('idle-random');
      // Restart the staggered row now and then so a card shows the ripple again.
      this.time.addEvent({
        delay: 4500,
        loop: true,
        callback: () => {
          top.forEach((s) => s.anims.stop());
          top.forEach((s) => s.setFrame(4));
          this.anims.staggerPlay('run', top, 120);
        },
      });
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scene: Crowd }));
  stage.say('this.anims.staggerPlay(key, sprites, ms); anims.create({ randomFrame: true })');
  return stage.dispose;
};

export default mount;
