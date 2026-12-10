// Animation mixing: this.anims.addMix(from, to, delay) applies when play() switches between them
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { makeBlobSheet } from './blob-sheet.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  class Mix extends Phaser.Scene {
    private blob!: Phaser.GameObjects.Sprite;
    private readout!: Phaser.GameObjects.Text;
    create() {
      makeBlobSheet(this, 'blob');
      this.anims.create({ key: 'idle', frames: this.anims.generateFrameNumbers('blob', { start: 0, end: 3 }), frameRate: 6, repeat: -1 });
      this.anims.create({ key: 'run', frames: this.anims.generateFrameNumbers('blob', { start: 4, end: 7 }), frameRate: 10, repeat: -1 });
      this.anims.addMix('idle', 'run', 700);
      this.blob = this.add.sprite(400, 230, 'blob').setScale(4).play('idle');
      this.readout = this.add.text(400, 440, '', { fontFamily: 'ui-monospace, monospace', fontSize: '28px', color: '#e6e9ef', align: 'center' }).setOrigin(0.5);
      let toRun = true;
      this.time.addEvent({
        delay: 2000,
        loop: true,
        callback: () => {
          this.blob.play(toRun ? 'run' : 'idle');
          toRun = !toRun;
        },
      });
    }
    override update() {
      const a = this.blob.anims;
      this.readout.setText(`current: ${a.currentAnim?.key}\nqueued by the mix: ${a.nextAnim ?? 'none'}\naddMix('idle', 'run', 700)`);
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scene: Mix }));
  stage.say('this.anims.addMix("idle", "run", 700); sprite.play("run")');
  return stage.dispose;
};

export default mount;
