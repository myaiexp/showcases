// An animated fill color changes hue over time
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
        fill: {
          enable: true,
          color: { value: '#ff3366', animation: { enable: true, speed: 40, sync: false } },
        },
      },
      size: { value: { min: 3, max: 7 } },
      move: { enable: true, speed: 1.4 },
    },
  };
  stage.own(await tsParticles.load({ element: stage.root, options: { fullScreen: false, ...options } }));

  stage.say('paint.fill.color.animation: { enable: true, speed: 40 }');
  return stage.dispose;
};

export default mount;
