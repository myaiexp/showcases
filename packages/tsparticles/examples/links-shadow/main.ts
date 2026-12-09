// links.shadow blurs a colored glow around each line
import { tsParticles, type ISourceOptions } from '@tsparticles/engine';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx);
  const card = stage.preview; // cards are 280x200: fewer, smaller particles

  const options: ISourceOptions = {
    particles: {
      number: { value: card ? 28 : 50 },
      paint: { fill: { enable: true, color: { value: '#ccfbf1' } } },
      size: { value: 2 },
      move: { enable: true, speed: 1, outModes: { default: 'bounce' } },
      links: {
        enable: true,
        distance: 130,
        color: '#2dd4bf',
        opacity: 0.8,
        width: 1.5,
        shadow: { enable: true, blur: 6, color: '#14b8a6' },
      },
    },
  };
  stage.own(await tsParticles.load({ element: stage.root, options: { fullScreen: false, ...options } }));

  stage.say('links.shadow: { enable, blur: 6, color }');
  return stage.dispose;
};

export default mount;
