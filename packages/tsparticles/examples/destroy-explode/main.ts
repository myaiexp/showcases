// destroy.mode explode swells and fades a particle out as it is removed
import { tsParticles, type ISourceOptions } from '@tsparticles/engine';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx);
  const card = stage.preview; // cards are 280x200: fewer, smaller particles

  const options: ISourceOptions = {
    particles: {
      number: { value: card ? 14 : 28 },
      paint: { fill: { enable: true, color: { value: ['#fcd34d', '#f97316', '#ef4444'] } } },
      size: { value: { min: 4, max: 8 } },
      opacity: { value: 0.9 },
      life: {
        count: 0,
        delay: { value: { min: 0, max: 2 }, sync: false },
        duration: { value: { min: 1, max: 3 }, sync: false },
      },
      move: { enable: true, speed: 1, outModes: { default: 'bounce' } },
      destroy: { mode: 'explode', explode: { maxSizeFactor: 4, speed: 2 } },
    },
  };
  stage.own(await tsParticles.load({ element: stage.root, options: { fullScreen: false, ...options } }));

  stage.say("destroy: { mode: 'explode', explode: { maxSizeFactor: 4 } }");
  return stage.dispose;
};

export default mount;
