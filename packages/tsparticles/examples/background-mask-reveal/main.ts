// backgroundMask covers the scene and the particles cut holes in the cover
import { tsParticles, type ISourceOptions } from '@tsparticles/engine';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx);
  const card = stage.preview; // cards are 280x200: fewer, smaller particles

  const options: ISourceOptions = {
    background: { image: 'linear-gradient(120deg, #22d3ee, #a78bfa, #f472b6)', size: 'cover' },
    backgroundMask: {
      enable: true,
      // destination-out erases the cover where a particle is drawn.
      composite: 'destination-out',
      cover: { color: { value: '#0b0e14' }, opacity: 1 },
    },
    particles: {
      number: { value: card ? 14 : 24 },
      size: { value: { min: 16, max: 34 } },
      move: { enable: true, speed: 1.4, outModes: { default: 'bounce' } },
    },
  };
  stage.own(await tsParticles.load({ element: stage.root, options: { fullScreen: false, ...options } }));

  stage.say("backgroundMask: { enable, composite: 'destination-out', cover }");
  return stage.dispose;
};

export default mount;
