// paint.fill.opacity sets the alpha of the fill apart from the particle opacity
import { tsParticles, type ISourceOptions } from '@tsparticles/engine';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx);
  const card = stage.preview; // cards are 280x200: fewer, smaller particles

  const options: ISourceOptions = {
    particles: {
      number: { value: card ? 20 : 40 },
      paint: {
        fill: { enable: true, color: { value: '#22d3ee' }, opacity: 0.25 },
        stroke: { width: 2, color: { value: '#22d3ee' } },
      },
      size: { value: { min: 10, max: 22 } },
      move: { enable: true, speed: 1, outModes: { default: 'bounce' } },
    },
  };
  stage.own(await tsParticles.load({ element: stage.root, options: { fullScreen: false, ...options } }));

  stage.say('paint.fill.opacity: 0.25');
  return stage.dispose;
};

export default mount;
