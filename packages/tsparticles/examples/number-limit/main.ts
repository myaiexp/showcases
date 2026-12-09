// number.limit caps the total, either deleting the oldest or waiting
import { tsParticles, type ISourceOptions } from '@tsparticles/engine';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { hint: 'Add particles: the count stops at the limit.' });
  const card = stage.preview; // cards are 280x200: fewer, smaller particles

  const options: ISourceOptions = {
    particles: {
      number: { value: 10, limit: { value: 30, mode: 'delete' } },
      paint: { fill: { enable: true, color: { value: ['#fda4af', '#fcd34d'] } } },
      size: { value: { min: 3, max: 6 } },
      move: { enable: true, speed: 1.5, outModes: { default: 'bounce' } },
    },
  };
  const container = stage.own(
    await tsParticles.load({ element: stage.root, options: { fullScreen: false, ...options } }),
  );
  const add = (): void => {
    for (let i = 0; i < 5; i++) container.particles.addParticle();
  };
  stage.every(300, () => stage.say(`limit 30, delete mode: ${container.particles.count} particles`));
  stage.button('Add 5', add);
  stage.demo(700, add);

  stage.say("number: { limit: { value: 30, mode: 'delete' } }");
  return stage.dispose;
};

export default mount;
