// Per-property config: x: { value, duration, ease }, y: { value, duration, ease }, ...
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  class PerProp extends Phaser.Scene {
    create() {
      const trail = this.add.graphics();
      const ball = this.add.circle(100, 480, 28, 0xffd166);
      this.tweens.add({
        targets: ball,
        x: { value: 700, duration: 2400, ease: 'Linear' },
        y: { value: 100, duration: 1200, ease: 'Cubic.easeOut', yoyo: true, repeat: 0 },
        scale: { value: 2, duration: 600, ease: 'Back.easeOut', delay: 300, yoyo: true, repeat: 1 },
        alpha: { value: 0.3, duration: 400, yoyo: true, repeat: 5 },
        repeat: -1,
        repeatDelay: 600,
        onUpdate: () => trail.fillStyle(0xffffff, 0.4).fillCircle(ball.x, ball.y, 4),
        onRepeat: () => trail.clear(),
      });
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scene: PerProp }));
  stage.say('x: { value, duration, ease }, y: { … }, scale: { … }: timing per property');
  return stage.dispose;
};

export default mount;
