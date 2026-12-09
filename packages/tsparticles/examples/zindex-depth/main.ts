// zIndex values scale size, opacity and speed to fake distance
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
      zIndex: { value: { min: 0, max: 100 }, opacityRate: 1, sizeRate: 2, velocityRate: 1 },
      size: { value: { min: 3, max: 8 } },
      opacity: { value: 1 },
      move: { enable: true, speed: 2.4, direction: 'left', straight: true, outModes: { default: 'out' } },
    },
  };
  stage.own(await tsParticles.load({ element: stage.root, options: { fullScreen: false, ...options } }));

  stage.say('zIndex: { value: {0..100}, sizeRate, opacityRate, velocityRate }');
  return stage.dispose;
};

export default mount;
