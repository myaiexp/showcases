// Star shape: add.star(x, y, points, innerRadius, outerRadius) and its setters
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  class Stars extends Phaser.Scene {
    create() {
      const big = this.add.star(400, 280, 5, 40, 140, 0xffd166).setStrokeStyle(6, 0xffffff);
      const small = this.add.star(130, 130, 5, 20, 60, 0xef476f);
      const label = this.add.text(400, 520, '', { fontFamily: 'ui-monospace, monospace', fontSize: '34px', color: '#e6e9ef' }).setOrigin(0.5);
      this.tweens.add({ targets: [big, small], angle: 360, duration: 8000, repeat: -1 });

      let n = 4;
      this.time.addEvent({
        delay: 900,
        loop: true,
        callback: () => {
          n = n >= 12 ? 4 : n + 1;
          big.setPoints(n);
          small.setPoints(n);
          label.setText(n === 4 ? 'setPoints(4): a diamond' : `setPoints(${n})`);
        },
      });
      // Inner radius pulses: a small value spikes the star, a value near the outer radius rounds it.
      const r = { v: 20 };
      this.tweens.add({
        targets: r,
        v: 120,
        duration: 1800,
        yoyo: true,
        repeat: -1,
        ease: 'sine.inOut',
        onUpdate: () => {
          big.setInnerRadius(r.v);
          small.setInnerRadius(r.v / 3);
        },
      });
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scene: Stars }));
  stage.say('star.setPoints(n), setInnerRadius(r), setOuterRadius(r)');
  return stage.dispose;
};

export default mount;
