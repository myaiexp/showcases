// orbit makes each particle circle on a ring, with the ring optionally drawn
import { tsParticles, type ISourceOptions } from '@tsparticles/engine';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx);
  const card = stage.preview; // cards are 280x200: fewer, smaller particles

  const options: ISourceOptions = {
    particles: {
      number: { value: card ? 9 : 16 },
      paint: { fill: { enable: true, color: { value: ['#fcd34d', '#fda4af'] } } },
      size: { value: { min: 2, max: 4 } },
      orbit: {
        enable: true,
        radius: 24,
        rotation: { value: { min: 10, max: 40 } },
        animation: { enable: true, speed: 2 },
        opacity: 0.4,
        width: 1,
        color: { value: '#e2e8f0' },
      },
      move: { enable: true, speed: 0.5, outModes: { default: 'bounce' } },
    },
  };
  stage.own(await tsParticles.load({ element: stage.root, options: { fullScreen: false, ...options } }));

  stage.say('orbit: { enable, radius: 22, animation, opacity: 0.4 }');
  return stage.dispose;
};

export default mount;
