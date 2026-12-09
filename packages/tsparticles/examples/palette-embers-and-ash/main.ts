// root palette 'embers-and-ash' colours the particles and sets the scene's blend
import { tsParticles, type ISourceOptions } from '@tsparticles/engine';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx);
  const card = stage.preview; // cards are 280x200: fewer, smaller particles

  const options: ISourceOptions = {
    // The registered palette name. Its colors, blend mode and background come with it.
    palette: 'embers-and-ash',
    particles: {
      number: { value: card ? 45 : 90 },
      size: { value: { min: 1, max: 4 } },
      opacity: { value: { min: 0.3, max: 1 }, animation: { enable: true, speed: 0.8, sync: false } },
      move: { enable: true, speed: 1.4, direction: 'top', outModes: { default: 'out' } },
      wobble: { enable: true, distance: 12, speed: { min: -6, max: 6 } },
    },
  };
  stage.own(await tsParticles.load({ element: stage.root, options: { fullScreen: false, ...options } }));

  stage.say("palette: 'embers-and-ash'");
  return stage.dispose;
};

export default mount;
