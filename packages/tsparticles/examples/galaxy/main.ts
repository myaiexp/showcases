// An orbiting absorber turns particles scattered over a disc into a turning galaxy
import { tsParticles } from '@tsparticles/engine';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx);
  // The emitter's size is a percentage of the canvas, so a round disc needs the aspect ratio.
  const disc = 88;
  const discWidth = (disc * stage.height) / stage.width;

  stage.own(
    await tsParticles.load({
      element: stage.root,
      options: {
        fullScreen: false,
        background: { color: '#020208' },
        particles: {
          number: { value: 0 },
          paint: {
            fill: { enable: true, color: { value: ['#fff6e0', '#ffd8a8', '#a5c8ff', '#d0b3ff'] } },
          },
          size: { value: { min: 0.5, max: stage.preview ? 1.6 : 2.2 } },
          opacity: { value: { min: 0.3, max: 1 } },
          move: { enable: true, speed: stage.preview ? 1.2 : 1.6 },
          // Stars fade in and out, so the disc keeps renewing as the inner ones fall inward.
          life: { duration: { value: { min: 8, max: 16 } }, count: 1 },
          twinkle: { particles: { enable: true, frequency: 0.03, opacity: 1 } },
        },
        // A circular emitter scatters new stars over the whole disc.
        emitters: {
          position: { x: 50, y: 50 },
          shape: { type: 'circle' },
          size: { width: discWidth, height: disc },
          startCount: stage.preview ? 220 : 520,
          rate: { quantity: stage.preview ? 3 : 6, delay: 0.1 },
        },
        absorbers: {
          position: { x: 50, y: 50 },
          color: { value: '#fff3c4' },
          opacity: 0.9,
          size: { value: stage.preview ? 3 : 5, density: 3 },
          // orbits: each captured particle is put on a circle around the absorber at its own
          // distance; inner circles turn faster, which winds the disc as it goes.
          orbits: true,
          // Keep stars that reach the core instead of swallowing them.
          destroy: false,
        },
      },
    }),
  );

  stage.say('absorbers { orbits: true } + a circle emitter');
  return stage.dispose;
};

export default mount;
