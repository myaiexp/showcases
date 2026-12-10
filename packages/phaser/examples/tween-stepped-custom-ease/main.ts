// Stepped ease with easeParams, and ease as your own function(t)
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  class Custom extends Phaser.Scene {
    create() {
      const rows: [string, Phaser.Types.Tweens.TweenBuilderConfig['ease'], unknown[] | undefined, number][] = [
        ["ease: 'Stepped', easeParams: [8]", 'Stepped', [8], 0xef476f],
        ['ease: t => t * t', (t: number) => t * t, undefined, 0xffd166],
        ['ease: t => t + sin(t * 6π) * 0.08', (t: number) => t + Math.sin(t * Math.PI * 6) * 0.08 * (1 - t), undefined, 0x06d6a0],
      ];
      rows.forEach(([label, ease, params, color], i) => {
        const y = 150 + i * 150;
        this.add.text(60, y - 60, label, { fontFamily: 'ui-monospace, monospace', fontSize: '24px', color: '#9aa6bd' });
        this.add.rectangle(400, y + 10, 680, 2, 0x2a3a52);
        const box = this.add.rectangle(80, y + 10, 50, 50, color);
        this.tweens.add({ targets: box, x: 720, duration: 2400, ease, easeParams: params, yoyo: true, hold: 300, repeat: -1 });
      });
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scene: Custom }));
  stage.say('ease: "Stepped" + easeParams, or ease: (t) => number');
  return stage.dispose;
};

export default mount;
