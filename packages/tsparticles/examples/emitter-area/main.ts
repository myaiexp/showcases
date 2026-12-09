// Emitters plugin: emitters.size: width 100%, height 0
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
        particles: {
          number: { value: 0 },
          paint: { fill: { enable: true, color: { value: ['#7dd3fc', '#c084fc', '#f472b6'] } } },
          size: { value: { min: 2, max: 4 } },
          opacity: { value: 0.9 },
          move: { enable: true, speed: 2, outModes: { default: 'destroy' } },
        },
        emitters: {
          position: { x: 50, y: 0 },
          // A line as wide as the scene (percent of its size) and no height.
          size: { width: 100, height: 0, mode: 'percent' },
          direction: 90,
          rate: { quantity: 2, delay: 0.1 },
          particles: {
            move: { speed: { min: 1, max: 3 }, angle: { value: 10, offset: 0 } },
            size: { value: { min: 1, max: 3 } },
          },
        },
      },
    }),
  );
  stage.say('emitters.size: width 100%, height 0');
  return stage.dispose;
};

export default mount;
