// Path generator zigzag: particles follow its movement
import { tsParticles } from '@tsparticles/engine';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx);
  stage.own(
    await tsParticles.load({
      element: stage.root,
      options: {
        fullScreen: false,
        // The trail plugin fades the canvas a little each frame instead of clearing it, so routes stay visible.
        trail: { enable: true, length: 25, fill: { color: '#0b0e14' } },
        particles: {
          number: { value: stage.preview ? 40 : 90 },
          paint: { fill: { enable: true, color: { value: ['#7dd3fc', '#c084fc', '#f472b6'] } } },
          size: { value: 2 },
          opacity: { value: 0.9 },
          move: {
            enable: true,
            speed: 1.5,
            // Each frame the generator adds a vector to the particle's movement.
            path: {
              enable: true,
              generator: 'zigZagPathGenerator',
              options: { waveHeight: { min: 2, max: 5 }, waveLength: { min: 2, max: 6 } },
            },
            outModes: { default: 'out' },
          },
        },
      },
    }),
  );
  stage.say('zigZagPathGenerator: waveHeight, waveLength');
  return stage.dispose;
};

export default mount;
