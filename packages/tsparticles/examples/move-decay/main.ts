// move.decay slows particles a little more each frame until they stop
import { tsParticles, type ISourceOptions } from '@tsparticles/engine';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { hint: 'Press Refresh burst to throw them out again.' });
  const card = stage.preview; // cards are 280x200: fewer, smaller particles

  const options: ISourceOptions = {
    particles: {
      number: { value: card ? 50 : 100 },
      paint: { fill: { enable: true, color: { value: ['#fca5a5', '#fcd34d'] } } },
      size: { value: { min: 2, max: 5 } },
      move: {
        enable: true,
        direction: 'none',
        speed: { min: 6, max: 14 },
        random: true,
        decay: 0.02,
        outModes: { default: 'bounce' },
      },
    },
  };
  const container = stage.own(
    await tsParticles.load({ element: stage.root, options: { fullScreen: false, ...options } }),
  );
  stage.button('Burst', () => void container.refresh());
  stage.demo(3500, () => void container.refresh());

  stage.say('move: { decay: 0.02 }');
  return stage.dispose;
};

export default mount;
