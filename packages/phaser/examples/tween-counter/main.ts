// Number tween: this.tweens.addCounter({ from, to }) with tween.getValue() in onUpdate
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  class Counter extends Phaser.Scene {
    create() {
      const score = this.add.text(400, 150, '0', { fontFamily: 'ui-monospace, monospace', fontSize: '150px', color: '#ffd166' }).setOrigin(0.5);
      const bar = this.add.rectangle(100, 330, 0, 40, 0x06d6a0).setOrigin(0, 0.5);
      this.add.rectangle(100, 330, 600, 40).setOrigin(0, 0.5).setStrokeStyle(3, 0xffffff, 0.5);
      const ring = this.add.graphics();
      this.tweens.addCounter({
        from: 0,
        to: 1000,
        duration: 2600,
        ease: 'Cubic.easeOut',
        yoyo: true,
        hold: 500,
        repeat: -1,
        onUpdate: (tween) => {
          const v = tween.getValue() ?? 0;
          score.setText(String(Math.round(v)));
          bar.width = (v / 1000) * 600;
          ring.clear().lineStyle(14, 0x7dd3fc).beginPath().arc(400, 470, 70, -Math.PI / 2, -Math.PI / 2 + (v / 1000) * Math.PI * 2).strokePath();
        },
      });
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scene: Counter }));
  stage.say('this.tweens.addCounter({ from: 0, to: 1000, onUpdate: t => t.getValue() })');
  return stage.dispose;
};

export default mount;
