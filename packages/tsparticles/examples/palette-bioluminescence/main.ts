// root palette 'bioluminescence' colours the particles and sets the scene's blend
import { tsParticles, type ISourceOptions } from '@tsparticles/engine';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx);
  const card = stage.preview; // cards are 280x200: fewer, smaller particles

  const options: ISourceOptions = {
    // The registered palette name. Its colors, blend mode and background come with it.
    palette: 'bioluminescence',
    particles: {
      number: { value: card ? 35 : 70 },
      size: { value: { min: 2, max: 6 } },
      opacity: { value: { min: 0.2, max: 1 }, animation: { enable: true, speed: 0.7, sync: false } },
      shadow: { enable: true, blur: 12, color: { value: '#22d3ee' }, offset: { x: 0, y: 0 } },
      move: { enable: true, speed: 0.6, outModes: { default: 'bounce' } },
    },
  };
  stage.own(await tsParticles.load({ element: stage.root, options: { fullScreen: false, ...options } }));

  stage.say("palette: 'bioluminescence'");
  return stage.dispose;
};

export default mount;
