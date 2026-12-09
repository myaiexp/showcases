// opacity.animation.destroy removes a particle when it reaches the minimum
import { tsParticles, type ISourceOptions } from '@tsparticles/engine';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx);
  const card = stage.preview; // cards are 280x200: fewer, smaller particles

  const options: ISourceOptions = {
    particles: {
      number: { value: card ? 30 : 60 },
      paint: { fill: { enable: true, color: { value: '#a5f3fc' } } },
      opacity: {
        value: { min: 0, max: 1 },
        animation: { enable: true, speed: 0.6, startValue: 'max', destroy: 'min' },
      },
      size: { value: { min: 3, max: 8 } },
      move: { enable: true, speed: 1 },
    },
  };
  stage.own(await tsParticles.load({ element: stage.root, options: { fullScreen: false, ...options } }));

  stage.say("opacity.animation.destroy: 'min'");
  return stage.dispose;
};

export default mount;
