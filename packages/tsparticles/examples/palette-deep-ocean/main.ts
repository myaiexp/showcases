// root palette 'deep-ocean' colours the particles and sets the scene's blend
import { tsParticles, type ISourceOptions } from '@tsparticles/engine';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx);
  const card = stage.preview; // cards are 280x200: fewer, smaller particles

  const options: ISourceOptions = {
    // The registered palette name. Its colors, blend mode and background come with it.
    palette: 'deep-ocean',
    particles: {
      number: { value: card ? 35 : 70 },
      size: { value: { min: 3, max: 12 } },
      opacity: { value: { min: 0.2, max: 0.7 } },
      move: { enable: true, speed: 1, direction: 'top', outModes: { default: 'out' } },
      wobble: { enable: true, distance: 10, speed: { min: -4, max: 4 } },
    },
  };
  stage.own(await tsParticles.load({ element: stage.root, options: { fullScreen: false, ...options } }));

  stage.say("palette: 'deep-ocean'");
  return stage.dispose;
};

export default mount;
