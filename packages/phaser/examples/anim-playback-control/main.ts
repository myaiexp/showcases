// Playback control: anims.timeScale, pause/resume, this.anims.globalTimeScale, stopAfterRepeat
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { makeBlobSheet } from './blob-sheet.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  class Control extends Phaser.Scene {
    create() {
      makeBlobSheet(this, 'blob');
      this.anims.create({ key: 'run', frames: this.anims.generateFrameNumbers('blob', { start: 4, end: 7 }), frameRate: 8, repeat: -1 });
      const a = this.add.sprite(200, 240, 'blob').setScale(3).play('run');
      const b = this.add.sprite(400, 240, 'blob').setScale(3).play('run');
      const c = this.add.sprite(600, 240, 'blob').setScale(3).play('run');
      const readout = this.add.text(400, 440, '', { fontFamily: 'ui-monospace, monospace', fontSize: '28px', color: '#e6e9ef', align: 'center' }).setOrigin(0.5);

      const steps: [string, () => void][] = [
        ['left: anims.timeScale = 0.25', () => (a.anims.timeScale = 0.25)],
        ['middle: anims.pause()', () => b.anims.pause()],
        ['right: anims.timeScale = 3', () => (c.anims.timeScale = 3)],
        ['middle: anims.resume()', () => b.anims.resume()],
        ['this.anims.globalTimeScale = 0.4 (all)', () => (this.anims.globalTimeScale = 0.4)],
        ['globalTimeScale = 1, timeScales reset', () => {
          this.anims.globalTimeScale = 1;
          a.anims.timeScale = c.anims.timeScale = 1;
        }],
        ['left: stopAfterRepeat(1)', () => a.anims.stopAfterRepeat(1)],
        ['left: play("run") again', () => a.play('run')],
      ];
      let i = 0;
      this.time.addEvent({
        delay: 1700,
        loop: true,
        startAt: 1000,
        callback: () => {
          const [name, run] = steps[i++ % steps.length]!;
          run();
          readout.setText(name);
        },
      });
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scene: Control }));
  stage.say('sprite.anims.timeScale / pause / resume / stopAfterRepeat; this.anims.globalTimeScale');
  return stage.dispose;
};

export default mount;
