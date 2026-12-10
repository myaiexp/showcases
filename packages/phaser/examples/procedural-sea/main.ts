// Procedural Sea: a Gradient sky, simplex-noise clouds and cellular-noise water, all drawn on the GPU
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  class Sea extends Phaser.Scene {
    clouds!: Phaser.GameObjects.NoiseSimplex2D;
    water!: Phaser.GameObjects.NoiseCell2D;
    wind = 1;

    create() {
      // Sky: a vertical gradient (shape points down) through two colour bands.
      this.add.gradient(
        {
          shape: { x: 0, y: 1 },
          bands: [
            { start: 0, end: 0.55, colorStart: 0x0b1033, colorEnd: 0x6a3a8c },
            { start: 0.55, end: 1, colorStart: 0x6a3a8c, colorEnd: 0xff9a6a },
          ],
          dither: true,
        },
        400, 170, 800, 340,
      );
      this.add.circle(400, 330, 70, 0xffd7a8);

      // Clouds: layered simplex noise, black where empty, added onto the sky.
      this.clouds = this.add
        .noisesimplex2d(
          {
            noiseCells: [6, 3],
            noiseIterations: 5,
            noiseWarpAmount: 0.6,
            noiseColorStart: 0x000000,
            noiseColorEnd: 0xc79ad8,
            noiseValuePower: 2.2,
          },
          400, 150, 800, 300,
        )
        .setBlendMode(Phaser.BlendModes.ADD);

      // Water: soft-edged cellular noise between two blues, squashed into the distance.
      this.water = this.add.noisecell2d(
        {
          noiseCells: [18, 6],
          noiseMode: 2,
          noiseSmoothing: 0.6,
          noiseIterations: 2,
          noiseColorStart: 0x0a2440,
          noiseColorEnd: 0x5fc4ee,
        },
        400, 470, 800, 260,
      );

      // The sun's glitter on the water: a stretched ellipse, added on top.
      const glint = this.add.ellipse(400, 420, 160, 120, 0xffd7a8, 0.35).setBlendMode(Phaser.BlendModes.ADD);
      this.tweens.add({ targets: glint, scaleX: 1.25, alpha: 0.2, duration: 1600, yoyo: true, repeat: -1, ease: 'sine.inOut' });

      stage.slider('wind', { min: 0, max: 4, step: 0.1, value: 1, onInput: (v) => (this.wind = v) });
    }

    override update(_time: number, delta: number) {
      const s = (delta / 1000) * this.wind;
      // noiseFlow evolves the pattern in place; noiseOffset slides it.
      this.clouds.noiseFlow += s * 0.25;
      this.clouds.noiseOffset[0]! += s * 0.08;
      this.water.noiseOffset[0]! += s * 0.15;
      this.water.noiseOffset[1]! -= s * 0.35;
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scene: Sea }));
  stage.say('add.gradient sky, add.noisesimplex2d clouds, add.noisecell2d water, animated each frame');
  return stage.dispose;
};

export default mount;
