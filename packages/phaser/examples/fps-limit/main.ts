// FPS limit: fps.limit slows the game loop; game.loop.actualFps reports what it achieves
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  class Choppy extends Phaser.Scene {
    private bars!: Phaser.GameObjects.Rectangle;
    private readout!: Phaser.GameObjects.Text;
    private ticks = 0;
    private perSecond = 0;
    private windowStart = 0;
    private windowCount = 0;

    create() {
      this.bars = this.add.rectangle(400, 200, 360, 36, 0x7dd3fc);
      this.add.rectangle(400, 200, 36, 360, 0x7dd3fc).setAlpha(0.5);
      this.readout = this.add
        .text(400, 430, '', { fontFamily: 'ui-monospace, monospace', fontSize: '36px', color: '#e6e9ef', align: 'center' })
        .setOrigin(0.5);
    }

    override update(_time: number, delta: number) {
      this.ticks++;
      // Rotation is time-based, so the spinner keeps its speed: only the frame rate changes.
      this.bars.angle += delta * 0.18;
      // Updates counted over one second: what the limit really allows through.
      this.windowCount++;
      if (this.time.now - this.windowStart >= 1000) {
        this.perSecond = this.windowCount;
        this.windowCount = 0;
        this.windowStart = this.time.now;
      }
      const loop = this.game.loop;
      this.readout.setText(
        `fps.limit ${this.game.config.fps.limit}\nupdates last second ${this.perSecond}\nloop.actualFps ${loop.actualFps.toFixed(0)}\nframe ${this.ticks}`,
      );
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, fps: { limit: 8 }, scene: Choppy }));
  stage.say('fps: { limit: 8 } holds the loop to 8 steps a second');
  return stage.dispose;
};

export default mount;
