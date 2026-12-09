// rotate.path turns each particle to face the way it moves
import { tsParticles, type ISourceOptions } from '@tsparticles/engine';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx);
  const card = stage.preview; // cards are 280x200: fewer, smaller particles

  const options: ISourceOptions = {
    particles: {
      number: { value: card ? 22 : 40 },
      shape: { type: 'triangle' },
      paint: { fill: { enable: true, color: { value: ['#5eead4', '#a5b4fc'] } } },
      size: { value: { min: 6, max: 11 } },
      rotate: { path: true },
      move: { enable: true, speed: 2.4, direction: 'none', random: true, outModes: { default: 'bounce' } },
    },
  };
  stage.own(await tsParticles.load({ element: stage.root, options: { fullScreen: false, ...options } }));

  stage.say('rotate: { path: true }');
  return stage.dispose;
};

export default mount;
