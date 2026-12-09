// A color animation per channel with h, s and l ranges
import { tsParticles, type ISourceOptions } from '@tsparticles/engine';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx);
  const card = stage.preview; // cards are 280x200: fewer, smaller particles

  const options: ISourceOptions = {
    particles: {
      number: { value: card ? 30 : 60 },
      paint: {
        fill: {
          enable: true,
          color: {
            value: '#f43f5e',
            animation: {
              h: { enable: true, speed: 30, min: 0, max: 360, sync: false },
              s: { enable: true, speed: 20, min: 40, max: 100, sync: false },
              l: { enable: true, speed: 15, min: 40, max: 80, sync: false },
            },
          },
        },
      },
      size: { value: { min: 4, max: 9 } },
      move: { enable: true, speed: 1.2 },
    },
  };
  stage.own(await tsParticles.load({ element: stage.root, options: { fullScreen: false, ...options } }));

  stage.say('color.animation: { h: {...}, s: {...}, l: {...} }');
  return stage.dispose;
};

export default mount;
