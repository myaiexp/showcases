// paint.fill.color.value as an array gives each particle one color from the list
import { tsParticles, type ISourceOptions } from '@tsparticles/engine';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx);
  const card = stage.preview; // cards are 280x200: fewer, smaller particles

  const options: ISourceOptions = {
  particles: {
    number: { value: card ? 40 : 90 },
    paint: { fill: { enable: true, color: { value: ['#f43f5e', '#f59e0b', '#10b981', '#3b82f6', '#8b5cf6'] } } },
    size: { value: { min: 3, max: 8 } },
    move: { enable: true, speed: 1.4 },
  },
  };
  stage.own(
    await tsParticles.load({ element: stage.root, options: { fullScreen: false, ...options } }),
  );

  stage.say('paint.fill.color.value: [\'#...\', \'#...\']');
  return stage.dispose;
};

export default mount;
