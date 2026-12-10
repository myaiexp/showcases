// Yoyo, repeatDelay, playReverse() and anims.reverse()
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { makeBlobSheet } from './blob-sheet.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  class Yoyo extends Phaser.Scene {
    create() {
      makeBlobSheet(this, 'blob');
      const frames = this.anims.generateFrameNumbers('blob', { start: 8, end: 11 });
      this.anims.create({ key: 'forward', frames, frameRate: 6, repeat: -1 });
      this.anims.create({ key: 'yoyo', frames, frameRate: 6, repeat: -1, yoyo: true });
      this.anims.create({ key: 'delayed', frames, frameRate: 6, repeat: -1, repeatDelay: 800 });

      const cols: [string, string][] = [
        ['forward', "play('forward')"],
        ['yoyo', 'yoyo: true'],
        ['delayed', 'repeatDelay: 800'],
      ];
      cols.forEach(([key, label], i) => {
        const x = 130 + i * 180;
        this.add.sprite(x, 230, 'blob').setScale(2.6).play(key);
        this.add.text(x, 350, label, { fontFamily: 'ui-monospace, monospace', fontSize: '20px', color: '#e6e9ef' }).setOrigin(0.5);
      });
      this.add.sprite(670, 230, 'blob').setScale(2.6).playReverse('forward');
      this.add.text(670, 350, 'playReverse()', { fontFamily: 'ui-monospace, monospace', fontSize: '20px', color: '#e6e9ef' }).setOrigin(0.5);
      // Toggle the direction of a running animation.
      const flipper = this.add.sprite(400, 470, 'blob').setScale(1.8).play('forward');
      const label = this.add.text(520, 470, '', { fontFamily: 'ui-monospace, monospace', fontSize: '22px', color: '#ffd166' }).setOrigin(0, 0.5);
      this.time.addEvent({
        delay: 1400,
        loop: true,
        callback: () => {
          flipper.anims.reverse();
          label.setText(`anims.reverse()\nforward: ${flipper.anims.forward}`);
        },
      });
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scene: Yoyo }));
  stage.say('one frame list, four playback modes');
  return stage.dispose;
};

export default mount;
