// particles.repulse makes every particle shove its neighbours aside
import { tsParticles, type ISourceOptions } from '@tsparticles/engine';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx);
  const card = stage.preview; // cards are 280x200: fewer, smaller particles

  const options: ISourceOptions = {
    particles: {
      number: { value: card ? 25 : 50 },
      paint: { fill: { enable: true, color: { value: '#99f6e4' } } },
      size: { value: 4 },
      // The class reads `enabled`, not `enable` as the docs table says.
      repulse: { enabled: true, distance: 80, duration: 1, factor: 1, speed: 1 },
      move: { enable: true, speed: 1, outModes: { default: 'bounce' } },
    },
  };
  stage.own(await tsParticles.load({ element: stage.root, options: { fullScreen: false, ...options } }));

  stage.say('repulse: { enabled: true, distance: 80, factor: 1 }');
  return stage.dispose;
};

export default mount;
