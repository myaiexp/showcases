// root palette 'bokeh-gold' colours the particles and sets the scene's blend
import { tsParticles, type ISourceOptions } from '@tsparticles/engine';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx);
  const card = stage.preview; // cards are 280x200: fewer, smaller particles

  const options: ISourceOptions = {
    // The registered palette name. Its colors, blend mode and background come with it.
    palette: 'bokeh-gold',
    particles: {
      number: { value: card ? 25 : 50 },
      size: { value: { min: 12, max: 34 } },
      opacity: { value: { min: 0.1, max: 0.5 } },
      move: { enable: true, speed: 0.5, outModes: { default: 'out' } },
    },
  };
  stage.own(await tsParticles.load({ element: stage.root, options: { fullScreen: false, ...options } }));

  stage.say("palette: 'bokeh-gold'");
  return stage.dispose;
};

export default mount;
