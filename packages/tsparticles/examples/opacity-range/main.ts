// opacity.value as a min and max gives every particle its own alpha
import { tsParticles, type ISourceOptions } from '@tsparticles/engine';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx);
  const card = stage.preview; // cards are 280x200: fewer, smaller particles

  const options: ISourceOptions = {
    particles: {
      number: { value: card ? 50 : 110 },
      paint: { fill: { enable: true, color: { value: '#ffffff' } } },
      opacity: { value: { min: 0.1, max: 1 } },
      size: { value: { min: 2, max: 6 } },
      move: { enable: true, speed: 0.8 },
    },
  };
  stage.own(await tsParticles.load({ element: stage.root, options: { fullScreen: false, ...options } }));

  stage.say('opacity: { value: { min: 0.1, max: 1 } }');
  return stage.dispose;
};

export default mount;
