// background.image takes any CSS background-image value, gradients included
import { tsParticles, type ISourceOptions } from '@tsparticles/engine';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx);
  const card = stage.preview; // cards are 280x200: fewer, smaller particles

  const options: ISourceOptions = {
    background: {
      // Any CSS background-image works, so a gradient needs no file.
      image: 'linear-gradient(160deg, #1e3a8a 0%, #7c3aed 55%, #db2777 100%)',
      position: '50% 50%',
      repeat: 'no-repeat',
      size: 'cover',
    },
    particles: {
      number: { value: card ? 30 : 60 },
      paint: { fill: { enable: true, color: { value: '#ffffff' } } },
      opacity: { value: { min: 0.3, max: 0.9 } },
      size: { value: { min: 1, max: 4 } },
      move: { enable: true, speed: 1, direction: 'top', outModes: { default: 'out' } },
    },
  };
  stage.own(await tsParticles.load({ element: stage.root, options: { fullScreen: false, ...options } }));

  stage.say("background.image: 'linear-gradient(...)'");
  return stage.dispose;
};

export default mount;
