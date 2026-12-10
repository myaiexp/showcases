// Stagger: delay: this.tweens.stagger(ms, { grid: [cols, rows], from: 'center' })
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const COLS = 10;
const ROWS = 7;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  class Ripple extends Phaser.Scene {
    create() {
      const cells: Phaser.GameObjects.Rectangle[] = [];
      for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
          cells.push(this.add.rectangle(110 + c * 64, 120 + r * 64, 52, 52, Phaser.Display.Color.HSVToRGB((c + r) / (COLS + ROWS), 0.6, 1).color));
        }
      }
      this.tweens.add({
        targets: cells,
        scale: 0.2,
        angle: 90,
        alpha: 0.3,
        duration: 600,
        ease: 'sine.inOut',
        yoyo: true,
        repeat: -1,
        repeatDelay: 600,
        // One delay value is spread over the grid, increasing with distance from the centre.
        delay: this.tweens.stagger(90, { grid: [COLS, ROWS], from: 'center' }),
      });
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scene: Ripple }));
  stage.say('delay: this.tweens.stagger(90, { grid: [10, 7], from: "center" })');
  return stage.dispose;
};

export default mount;
