// TimerEvent reading: getProgress, getOverallProgress, getRepeatCount, getRemaining
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  class Progress extends Phaser.Scene {
    private timer!: Phaser.Time.TimerEvent;
    private rings!: Phaser.GameObjects.Graphics;
    private readout!: Phaser.GameObjects.Text;
    private fires = 0;
    create() {
      this.rings = this.add.graphics();
      this.readout = this.add.text(400, 300, '', { fontFamily: 'ui-monospace, monospace', fontSize: '36px', color: '#e6e9ef', align: 'center' }).setOrigin(0.5);
      this.start();
    }
    private start() {
      this.fires = 0;
      // repeat: 9 -> one first fire plus nine repeats.
      this.timer = this.time.addEvent({
        delay: 450,
        repeat: 9,
        callback: () => {
          this.fires++;
          if (this.fires === 10) this.time.delayedCall(1200, () => this.start());
        },
      });
    }
    override update() {
      const t = this.timer;
      const arc = (r: number, p: number, color: number, w: number) =>
        this.rings.lineStyle(w, color).beginPath().arc(400, 300, r, -Math.PI / 2, -Math.PI / 2 + p * Math.PI * 2).strokePath();
      this.rings.clear();
      this.rings.lineStyle(10, 0x2a3a52).strokeCircle(400, 300, 250);
      this.rings.lineStyle(10, 0x2a3a52).strokeCircle(400, 300, 215);
      arc(250, t.getOverallProgress(), 0x06d6a0, 10);
      arc(215, t.getProgress(), 0xffd166, 10);
      this.readout.setText(`fired ${this.fires}\nrepeats left ${t.getRepeatCount()}\nnext in ${t.getRemaining().toFixed(0)} ms`);
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scene: Progress }));
  stage.say('outer: getOverallProgress(); inner: getProgress(); repeat: 9');
  return stage.dispose;
};

export default mount;
