// Ripples: a repeating radial gradient whose offset advances every frame
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  class Demo extends Phaser.Scene {
    create() {
      const ripples = this.add.gradient(
        {
          bands: [
            { colorStart: 0x0b1030, colorEnd: 0x3b82f6, size: 0.6, interpolation: 2 },
            { colorStart: 0x3b82f6, colorEnd: 0xe0f2ff, size: 0.2 },
            { colorStart: 0xe0f2ff, colorEnd: 0x0b1030, size: 0.2 },
          ],
          shapeMode: 2,
          repeatMode: 2, // SAWTOOTH: values wrap, so the ramp repeats
          start: { x: 0.5, y: 0.5 },
          shape: { x: 0.12, y: 0 },
          dither: true,
        },
        400,
        300,
        800,
        600,
      );
      this.events.on('update', (t: number) => {
        ripples.offset = -t / 1800;
      });
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scene: Demo }));
  stage.say('gradient.offset animated, repeatMode: 2 (SAWTOOTH), shapeMode: 2 (RADIAL)');
  return stage.dispose;
};

export default mount;
