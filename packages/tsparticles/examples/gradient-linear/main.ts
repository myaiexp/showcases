// particles.gradient fills each particle with a linear gradient
import { tsParticles, type ISourceOptions } from '@tsparticles/engine';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx);
  const card = stage.preview; // cards are 280x200: fewer, smaller particles

  const options: ISourceOptions = {
    particles: {
      number: { value: card ? 25 : 50 },
      size: { value: { min: 10, max: 22 } },
      move: { enable: true, speed: 1, outModes: { default: 'bounce' } },
      gradient: [
        {
          type: 'linear',
          angle: { value: 0, direction: 'clockwise', animation: { enable: true, speed: 60 } },
          colors: [
            { stop: 0, value: { value: '#f43f5e' } },
            { stop: 0.5, value: { value: '#fbbf24' } },
            { stop: 1, value: { value: '#22d3ee' } },
          ],
        },
      ],
    },
  };
  stage.own(await tsParticles.load({ element: stage.root, options: { fullScreen: false, ...options } }));

  stage.say("gradient: { type: 'linear', angle, colors }");
  return stage.dispose;
};

export default mount;
