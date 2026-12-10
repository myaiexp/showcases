// Loops: loop: true, startAt to fire early, and timer.remove() to stop one
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  class Loops extends Phaser.Scene {
    create() {
      const rows: [string, number, Phaser.Types.Time.TimerEventConfig][] = [
        ['loop: true, delay: 1200', 0xef476f, { delay: 1200, loop: true }],
        ['startAt: 1100 (first beat after 100 ms)', 0xffd166, { delay: 1200, loop: true, startAt: 1100 }],
        ['loop, then timer.remove() after 4 beats', 0x06d6a0, { delay: 600, loop: true }],
      ];
      rows.forEach(([label, color, cfg], i) => {
        const y = 130 + i * 160;
        this.add.text(60, y - 70, label, { fontFamily: 'ui-monospace, monospace', fontSize: '24px', color: '#9aa6bd' });
        const dot = this.add.circle(110, y, 36, color, 0.35);
        const count = this.add.text(180, y, '0', { fontFamily: 'ui-monospace, monospace', fontSize: '44px', color: '#e6e9ef' }).setOrigin(0, 0.5);
        let n = 0;
        const timer = this.time.addEvent({
          ...cfg,
          callback: () => {
            count.setText(String(++n));
            dot.setFillStyle(color, 1);
            this.tweens.add({ targets: dot, fillAlpha: 0.35, scale: { from: 1.4, to: 1 }, duration: 400 });
            if (i === 2 && n === 4) {
              timer.remove();
              count.setText('4 (removed)');
              this.time.delayedCall(2600, () => this.scene.restart());
            }
          },
        });
      });
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scene: Loops }));
  stage.say('time.addEvent({ delay, loop: true, startAt }); timer.remove()');
  return stage.dispose;
};

export default mount;
