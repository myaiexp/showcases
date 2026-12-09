// root palette 'vaporwave' colours the particles and sets the scene's blend
import { tsParticles, type ISourceOptions } from '@tsparticles/engine';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx);
  const card = stage.preview; // cards are 280x200: fewer, smaller particles

  const options: ISourceOptions = {
    // The registered palette name. Its colors, blend mode and background come with it.
    palette: 'vaporwave',
    particles: {
      number: { value: card ? 24 : 45 },
      shape: { type: 'square' },
      size: { value: { min: 8, max: 18 } },
      rotate: { value: { min: 0, max: 360 }, animation: { enable: true, speed: 20, sync: false } },
      move: { enable: true, speed: 1, outModes: { default: 'bounce' } },
    },
  };
  stage.own(await tsParticles.load({ element: stage.root, options: { fullScreen: false, ...options } }));

  stage.say("palette: 'vaporwave'");
  return stage.dispose;
};

export default mount;
