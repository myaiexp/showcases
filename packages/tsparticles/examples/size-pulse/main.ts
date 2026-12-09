// size.animation pulses each particle between the ends of its size range
import { tsParticles, type ISourceOptions } from '@tsparticles/engine';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { hint: 'Speed is live.' });
  const card = stage.preview; // cards are 280x200: fewer, smaller particles

  const options: ISourceOptions = {
    particles: {
      number: { value: card ? 30 : 60 },
      paint: { fill: { enable: true, color: { value: '#f9a8d4' } } },
      size: {
        value: { min: 2, max: 14 },
        animation: { enable: true, speed: 8, startValue: 'random', sync: false },
      },
      move: { enable: true, speed: 0.8 },
    },
  };
  const container = stage.own(
    await tsParticles.load({ element: stage.root, options: { fullScreen: false, ...options } }),
  );
  stage.slider('animation.speed', {
    min: 1,
    max: 30,
    step: 1,
    value: 8,
    onInput: (v) => {
      (container.options.particles['size'] as { animation: { speed: number } }).animation.speed = v;
      void container.refresh();
    },
  });

  stage.say("size.animation: { enable, speed: 8, startValue: 'random' }");
  return stage.dispose;
};

export default mount;
