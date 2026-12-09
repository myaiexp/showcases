// root palette 'aurora-borealis' colours the particles and sets the scene's blend
import { tsParticles, type ISourceOptions } from '@tsparticles/engine';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx);
  const card = stage.preview; // cards are 280x200: fewer, smaller particles

  const options: ISourceOptions = {
    // The registered palette name. Its colors, blend mode and background come with it.
    palette: 'aurora-borealis',
    particles: {
      number: { value: card ? 30 : 60 },
      size: { value: { min: 10, max: 22 } },
      opacity: { value: { min: 0.2, max: 0.6 } },
      move: { enable: true, speed: 0.7, direction: 'top', outModes: { default: 'out' } },
    },
  };
  stage.own(await tsParticles.load({ element: stage.root, options: { fullScreen: false, ...options } }));

  stage.say("palette: 'aurora-borealis'");
  return stage.dispose;
};

export default mount;
