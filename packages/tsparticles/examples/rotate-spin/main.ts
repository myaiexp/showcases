// rotate.animation spins each particle at a chosen speed and direction
import { tsParticles, type ISourceOptions } from '@tsparticles/engine';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { hint: 'Speed is live.' });
  const card = stage.preview; // cards are 280x200: fewer, smaller particles

  const options: ISourceOptions = {
    particles: {
      number: { value: card ? 22 : 40 },
      shape: { type: 'square' },
      paint: { fill: { enable: true, color: { value: ['#fbbf24', '#fb7185'] } } },
      size: { value: { min: 8, max: 16 } },
      rotate: {
        value: { min: 0, max: 360 },
        direction: 'random',
        animation: { enable: true, speed: 40, sync: false },
      },
      move: { enable: true, speed: 0.6 },
    },
  };
  const container = stage.own(
    await tsParticles.load({ element: stage.root, options: { fullScreen: false, ...options } }),
  );
  stage.slider('animation.speed', {
    min: 0,
    max: 200,
    step: 10,
    value: 40,
    onInput: (v) => {
      (container.options.particles['rotate'] as { animation: { speed: number } }).animation.speed = v;
      void container.refresh();
    },
  });

  stage.say("rotate.animation: { enable, speed: 40 }, direction: 'random'");
  return stage.dispose;
};

export default mount;
