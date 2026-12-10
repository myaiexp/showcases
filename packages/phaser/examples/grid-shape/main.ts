// Grid shape: add.grid(x, y, w, h, cellW, cellH, fill) with setAltFillStyle, setStrokeStyle and strokeOutside
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  class Cells extends Phaser.Scene {
    create() {
      const grid = this.add.grid(400, 270, 560, 400, 70, 70, 0x1d3557);
      grid.setAltFillStyle(0x457b9d, 1).setStrokeStyle(2, 0xf1faee, 0.7);
      const label = this.add.text(400, 530, '', { fontFamily: 'ui-monospace, monospace', fontSize: '30px', color: '#e6e9ef' }).setOrigin(0.5);

      const steps: [string, () => void][] = [
        ['setAltFillStyle(0x457b9d)', () => grid.setAltFillStyle(0x457b9d, 1)],
        ['strokeOutside = false', () => (grid.strokeOutside = false)],
        ['strokeOutside = true', () => (grid.strokeOutside = true)],
        ['setAltFillStyle()  (no alternating)', () => grid.setAltFillStyle()],
        ['setStrokeStyle(4, 0xe63946)', () => grid.setStrokeStyle(4, 0xe63946, 1)],
        ['setFillStyle(0x2a9d8f)', () => grid.setFillStyle(0x2a9d8f, 1)],
      ];
      let i = 0;
      this.time.addEvent({
        delay: 1300,
        loop: true,
        callback: () => {
          const [name, run] = steps[i++ % steps.length]!;
          run();
          label.setText(name);
        },
      });
      this.tweens.add({ targets: grid, angle: { from: -4, to: 4 }, duration: 2600, yoyo: true, repeat: -1, ease: 'sine.inOut' });
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scene: Cells }));
  stage.say('add.grid: cells, alternate fill, outlines, strokeOutside');
  return stage.dispose;
};

export default mount;
