// twinkle.links flashes a color along the link lines
import { tsParticles, type ISourceOptions } from '@tsparticles/engine';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx);
  const card = stage.preview; // cards are 280x200: fewer, smaller particles

  const options: ISourceOptions = {
    particles: {
      number: { value: card ? 30 : 55 },
      paint: { fill: { enable: true, color: { value: '#94a3b8' } } },
      size: { value: 2 },
      links: { enable: true, distance: 120, color: '#475569', opacity: 0.4 },
      // The docs call this part `lines`; 4.6 reads it as `links`.
      twinkle: { links: { enable: true, frequency: 0.04, opacity: 1, color: { value: '#f0abfc' } } },
      move: { enable: true, speed: 0.8, outModes: { default: 'bounce' } },
    },
  };
  stage.own(await tsParticles.load({ element: stage.root, options: { fullScreen: false, ...options } }));

  stage.say('twinkle.links: { enable, frequency: 0.04, color }');
  return stage.dispose;
};

export default mount;
