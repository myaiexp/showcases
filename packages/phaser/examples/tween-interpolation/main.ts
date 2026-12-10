// Array values: x: [..], y: [..] with interpolation: 'linear' | 'bezier' | 'catmull'
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const X = [80, 220, 360, 500, 640];
const Y = [380, 120, 330, 110, 360];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  class Interp extends Phaser.Scene {
    create() {
      const modes: [string, number][] = [
        ['linear', 0xef476f],
        ['bezier', 0xffd166],
        ['catmull', 0x06d6a0],
      ];
      X.forEach((x, i) => this.add.circle(x + 40, Y[i]! + 20, 7, 0xffffff, 0.8));
      modes.forEach(([mode, color], i) => {
        const dot = this.add.circle(0, 0, 16, color);
        this.add.text(60, 430 + i * 30, `interpolation: '${mode}'`, { fontFamily: 'ui-monospace, monospace', fontSize: '22px', color: `#${color.toString(16).padStart(6, '0')}` });
        const trail = this.add.graphics();
        this.tweens.add({
          targets: dot,
          x: X.map((v) => v + 40),
          y: Y.map((v) => v + 20),
          interpolation: mode,
          duration: 3200,
          ease: 'linear',
          yoyo: true,
          repeat: -1,
          delay: i * 150,
          onUpdate: () => trail.fillStyle(color, 0.5).fillCircle(dot.x, dot.y, 3),
          onRepeat: () => trail.clear(),
        });
      });
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scene: Interp }));
  stage.say('x: [a, b, c…], y: [...], interpolation: "linear" | "bezier" | "catmull"');
  return stage.dispose;
};

export default mount;
