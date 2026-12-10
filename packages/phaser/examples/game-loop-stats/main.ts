// Game loop stats: game.loop.actualFps, delta, rawDelta and game.getFrame()
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  class Stats extends Phaser.Scene {
    private text!: Phaser.GameObjects.Text;
    private bars!: Phaser.GameObjects.Graphics;
    private history: number[] = [];

    create() {
      this.text = this.add.text(40, 40, '', { fontFamily: 'ui-monospace, monospace', fontSize: '44px', color: '#e6e9ef', lineSpacing: 12 });
      this.bars = this.add.graphics();
      // Something that moves, so the deltas are doing a job.
      const dot = this.add.circle(60, 540, 18, 0x7dd3fc);
      this.tweens.add({ targets: dot, x: 740, duration: 1800, yoyo: true, repeat: -1, ease: 'sine.inOut' });
    }

    override update() {
      const loop = this.game.loop;
      this.history.push(loop.rawDelta);
      if (this.history.length > 60) this.history.shift();
      this.text.setText(
        [
          `actualFps  ${loop.actualFps.toFixed(1)}`,
          `delta      ${loop.delta.toFixed(2)} ms (smoothed)`,
          `rawDelta   ${loop.rawDelta.toFixed(2)} ms`,
          `frame      ${this.game.getFrame()}`,
          `time       ${(this.game.getTime() / 1000).toFixed(1)} s`,
        ].join('\n'),
      );
      this.bars.clear().fillStyle(0x7dffb0, 0.85);
      this.history.forEach((d, i) => {
        const h = Math.min(120, d * 5);
        this.bars.fillRect(60 + i * 11, 460 - h, 8, h);
      });
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scene: Stats }));
  stage.say('game.loop (TimeStep): actualFps, delta, rawDelta; game.getFrame(), game.getTime()');
  return stage.dispose;
};

export default mount;
