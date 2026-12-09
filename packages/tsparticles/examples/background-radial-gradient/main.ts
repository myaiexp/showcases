// A radial-gradient() set through background.image with a size and position
import { tsParticles, type ISourceOptions } from '@tsparticles/engine';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx);
  const card = stage.preview; // cards are 280x200: fewer, smaller particles

  const options: ISourceOptions = {
    background: {
      image: 'radial-gradient(circle at 30% 70%, #f59e0b 0%, #b91c1c 30%, #1c1917 75%)',
      size: '100% 100%',
      repeat: 'no-repeat',
    },
    particles: {
      number: { value: card ? 30 : 60 },
      paint: { fill: { enable: true, color: { value: ['#fde68a', '#fb923c'] } } },
      opacity: { value: { min: 0.4, max: 1 } },
      size: { value: { min: 1, max: 3 } },
      move: { enable: true, speed: 1.2, direction: 'top-right', outModes: { default: 'out' } },
    },
  };
  stage.own(await tsParticles.load({ element: stage.root, options: { fullScreen: false, ...options } }));

  stage.say("background.image: 'radial-gradient(...)'");
  return stage.dispose;
};

export default mount;
