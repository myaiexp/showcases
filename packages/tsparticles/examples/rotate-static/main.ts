// rotate.value sets each particle's starting angle
import { tsParticles, type ISourceOptions } from '@tsparticles/engine';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx);
  const card = stage.preview; // cards are 280x200: fewer, smaller particles

  const options: ISourceOptions = {
    particles: {
      number: { value: card ? 22 : 40 },
      shape: { type: 'square' },
      paint: { fill: { enable: true, color: { value: ['#f472b6', '#a78bfa', '#38bdf8'] } } },
      size: { value: { min: 8, max: 16 } },
      rotate: { value: { min: 0, max: 360 } },
      move: { enable: true, speed: 0.6 },
    },
  };
  stage.own(await tsParticles.load({ element: stage.root, options: { fullScreen: false, ...options } }));

  stage.say('rotate: { value: { min: 0, max: 360 } }');
  return stage.dispose;
};

export default mount;
