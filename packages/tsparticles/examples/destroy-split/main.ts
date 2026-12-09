// destroy.mode split replaces a destroyed particle with smaller ones
import { tsParticles, type ISourceOptions } from '@tsparticles/engine';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx);
  const card = stage.preview; // cards are 280x200: fewer, smaller particles

  const options: ISourceOptions = {
    particles: {
      number: { value: card ? 8 : 14, limit: { value: card ? 40 : 80, mode: 'delete' } },
      paint: { fill: { enable: true, color: { value: ['#fb7185', '#fbbf24', '#34d399'] } } },
      size: {
        value: { min: 14, max: 24 },
        animation: { enable: true, speed: 12, startValue: 'max', destroy: 'min', sync: false },
      },
      move: { enable: true, speed: 1.5, outModes: { default: 'bounce' } },
      destroy: {
        mode: 'split',
        split: { count: 2, factor: { value: { min: 2, max: 3 } }, rate: { value: { min: 2, max: 3 } } },
      },
    },
  };
  stage.own(await tsParticles.load({ element: stage.root, options: { fullScreen: false, ...options } }));

  stage.say("destroy: { mode: 'split', split: { count: 2, ... } }");
  return stage.dispose;
};

export default mount;
