// Effect filter: a visual effect drawn with each particle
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
          number: { value: stage.preview ? 14 : 30 },
          paint: { fill: { enable: true, color: { value: ['#7dd3fc', '#c084fc', '#f472b6'] } } },
          size: { value: { min: 10, max: 22 } },
          move: { enable: true, speed: 1.2, outModes: 'bounce' },
          effect: { type: 'filter', options: { filter: { sepia: 1, grayscale: 0.4, contrast: 1.2 } } },
          shape: { type: ['circle', 'square', 'triangle'] },
        },
      },
    }),
  );
  stage.say("effect filter: sepia 1, grayscale 0.4");
  return stage.dispose;
};

export default mount;
