// collisions with mode destroy remove a particle when two touch
import { tsParticles, type ISourceOptions } from '@tsparticles/engine';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { hint: 'Refresh to refill.' });
  const card = stage.preview; // cards are 280x200: fewer, smaller particles

  const options: ISourceOptions = {
    particles: {
      number: { value: card ? 30 : 60 },
      paint: { fill: { enable: true, color: { value: ['#fb7185', '#fdba74'] } } },
      size: { value: { min: 6, max: 12 } },
      collisions: { enable: true, mode: 'destroy' },
      move: { enable: true, speed: 1.6, outModes: { default: 'bounce' } },
    },
  };
  const container = stage.own(
    await tsParticles.load({ element: stage.root, options: { fullScreen: false, ...options } }),
  );
  stage.button('Refresh', () => void container.refresh());
  stage.demo(6000, () => void container.refresh());

  stage.say("collisions: { enable: true, mode: 'destroy' }");
  return stage.dispose;
};

export default mount;
