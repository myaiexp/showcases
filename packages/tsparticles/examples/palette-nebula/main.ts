// root palette 'nebula' colours the particles and sets the scene's blend
import { tsParticles, type ISourceOptions } from '@tsparticles/engine';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx);
  const card = stage.preview; // cards are 280x200: fewer, smaller particles

  const options: ISourceOptions = {
    // The registered palette name. Its colors, blend mode and background come with it.
    palette: 'nebula',
    particles: {
      number: { value: card ? 40 : 90 },
      shape: { type: 'circle' },
      size: { value: { min: 6, max: 14 } },
      opacity: { value: { min: 0.3, max: 0.8 } },
      move: { enable: true, speed: 0.8 },
    },
  };
  stage.own(await tsParticles.load({ element: stage.root, options: { fullScreen: false, ...options } }));

  stage.say("palette: 'nebula'");
  return stage.dispose;
};

export default mount;
