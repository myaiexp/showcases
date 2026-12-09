// collisions with mode absorb merge the smaller particle into the larger
import { tsParticles, type ISourceOptions } from '@tsparticles/engine';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { hint: 'Refresh to start the feeding again.' });
  const card = stage.preview; // cards are 280x200: fewer, smaller particles

  const options: ISourceOptions = {
    particles: {
      number: { value: card ? 24 : 40 },
      paint: { fill: { enable: true, color: { value: ['#a78bfa', '#f472b6', '#38bdf8'] } } },
      size: { value: { min: 5, max: 14 } },
      collisions: { enable: true, mode: 'absorb', absorb: { speed: 2 } },
      move: { enable: true, speed: 1.2, outModes: { default: 'bounce' } },
    },
  };
  const container = stage.own(
    await tsParticles.load({ element: stage.root, options: { fullScreen: false, ...options } }),
  );
  stage.button('Refresh', () => void container.refresh());
  stage.demo(7000, () => void container.refresh());

  stage.say("collisions: { enable: true, mode: 'absorb' }");
  return stage.dispose;
};

export default mount;
