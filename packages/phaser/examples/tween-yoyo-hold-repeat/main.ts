// Timing options: yoyo, hold, repeat, repeatDelay, delay, loop and completeDelay
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  class Timing extends Phaser.Scene {
    create() {
      const rows: [string, Omit<Phaser.Types.Tweens.TweenBuilderConfig, 'targets'>][] = [
        ['yoyo: true, repeat: -1', { yoyo: true, repeat: -1 }],
        ['yoyo, hold: 500', { yoyo: true, hold: 500, repeat: -1 }],
        ['repeat: -1, repeatDelay: 600', { repeat: -1, repeatDelay: 600 }],
        ['delay: 800, yoyo, repeat: -1', { delay: 800, yoyo: true, repeat: -1 }],
        ['loop: -1, loopDelay: 700', { loop: -1, loopDelay: 700 }],
      ];
      rows.forEach(([label, cfg], i) => {
        const y = 80 + i * 96;
        this.add.text(60, y - 38, label, { fontFamily: 'ui-monospace, monospace', fontSize: '22px', color: '#9aa6bd' });
        this.add.rectangle(400, y + 12, 680, 2, 0x2a3a52);
        const box = this.add.rectangle(100, y + 12, 44, 44, Phaser.Display.Color.HSVToRGB(i / 5, 0.65, 1).color);
        this.tweens.add({ targets: box, x: 700, duration: 1200, ease: 'sine.inOut', ...cfg });
      });
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scene: Timing }));
  stage.say('yoyo / hold / repeat / repeatDelay / delay / loop on the same 1200 ms move');
  return stage.dispose;
};

export default mount;
