// Colors accept hex, rgb(), hsl() and named strings in the same list
import { tsParticles, type ISourceOptions } from '@tsparticles/engine';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx);
  const card = stage.preview; // cards are 280x200: fewer, smaller particles

  const options: ISourceOptions = {
    particles: {
      number: { value: card ? 40 : 90 },
      paint: {
        fill: { enable: true, color: { value: ['#f43f5e', 'rgb(59, 130, 246)', 'hsl(150, 80%, 50%)', 'gold'] } },
      },
      size: { value: { min: 3, max: 7 } },
      move: { enable: true, speed: 1.3 },
    },
  };
  stage.own(await tsParticles.load({ element: stage.root, options: { fullScreen: false, ...options } }));

  stage.say('hex | rgb() | hsl() | named');
  return stage.dispose;
};

export default mount;
