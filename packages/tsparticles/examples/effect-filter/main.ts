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
          paint: { fill: { enable: true, color: { value: ['#f472b6'] } } },
          size: { value: { min: 12, max: 22 } },
          move: { enable: true, speed: 1.2, outModes: 'bounce' },
          effect: { type: 'filter', options: { filter: { hueRotate: 120, blur: 1, brightness: 1.4 } } },
        },
      },
    }),
  );
  stage.say('effect filter: hueRotate + blur + brightness');
  return stage.dispose;
};

export default mount;
