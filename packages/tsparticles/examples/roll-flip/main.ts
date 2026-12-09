// roll flips each particle around its axis with a dark back face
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
      paint: { fill: { enable: true, color: { value: ['#f97316', '#facc15', '#22c55e', '#3b82f6'] } } },
      size: { value: { min: 8, max: 14 } },
      roll: {
        enable: true,
        speed: { min: 5, max: 20 },
        darken: { enable: true, value: 30 },
        enlighten: { enable: true, value: 30 },
      },
      move: { enable: true, speed: 1, direction: 'bottom', outModes: { default: 'out' } },
    },
  };
  stage.own(await tsParticles.load({ element: stage.root, options: { fullScreen: false, ...options } }));

  stage.say('roll: { enable, speed, darken: { enable, value: 30 } }');
  return stage.dispose;
};

export default mount;
