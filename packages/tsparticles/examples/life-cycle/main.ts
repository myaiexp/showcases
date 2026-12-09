// particles.life gives particles a delay, a duration and a number of lives
import { tsParticles, type ISourceOptions } from '@tsparticles/engine';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx);
  const card = stage.preview; // cards are 280x200: fewer, smaller particles

  const options: ISourceOptions = {
    particles: {
      number: { value: card ? 40 : 80 },
      paint: { fill: { enable: true, color: { value: ['#fcd34d', '#fb7185'] } } },
      size: { value: { min: 3, max: 7 } },
      move: { enable: true, speed: 1 },
      life: {
        count: 0, // 0: respawn forever
        delay: { value: { min: 0.2, max: 2 }, sync: false },
        duration: { value: { min: 1, max: 3 }, sync: false },
      },
    },
  };
  stage.own(await tsParticles.load({ element: stage.root, options: { fullScreen: false, ...options } }));

  stage.say('life: { count: 0, delay, duration }');
  return stage.dispose;
};

export default mount;
