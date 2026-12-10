// NoiseSimplex2D evolving through noiseFlow, drawn over a sky gradient
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  class Demo extends Phaser.Scene {
    create() {
      this.add.gradient({ bands: { colorStart: 0x1e3a8a, colorEnd: 0x7dd3fc }, shape: { x: 0, y: 1 } }, 400, 300, 800, 600);

      // Factory names for noise objects are all lower case: noisesimplex2d, noisecell2d, …
      const clouds = this.add.noisesimplex2d(
        {
          noiseCells: [4, 3],
          noiseIterations: 5,
          noiseWarpAmount: 0.6,
          noiseColorStart: 0xffffff,
          noiseColorEnd: 0x000000,
          noiseSeed: [3, 7],
        },
        400,
        300,
        800,
        600,
      );
      // Black becomes see-through, so only the white cloud shapes remain over the sky.
      clouds.setBlendMode(Phaser.BlendModes.SCREEN);
      this.events.on('update', (t: number) => {
        clouds.noiseFlow = t / 4000;
        clouds.noiseOffset = [t / 20000, 0];
      });
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scene: Demo }));
  stage.say('add.noisesimplex2d({ noiseIterations, noiseWarpAmount, … }), noiseFlow advanced each frame');
  return stage.dispose;
};

export default mount;
