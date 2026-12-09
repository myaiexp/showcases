// opacity.animation breathes each particle between its min and max alpha
import { tsParticles, type ISourceOptions } from '@tsparticles/engine';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { hint: 'Speed and sync are live.' });
  const card = stage.preview; // cards are 280x200: fewer, smaller particles

  const options: ISourceOptions = {
    particles: {
      number: { value: card ? 40 : 80 },
      paint: { fill: { enable: true, color: { value: '#fde68a' } } },
      opacity: {
        value: { min: 0.05, max: 1 },
        animation: { enable: true, speed: 1, startValue: 'random', sync: false },
      },
      size: { value: { min: 3, max: 8 } },
      move: { enable: true, speed: 0.6 },
    },
  };
  const container = stage.own(
    await tsParticles.load({ element: stage.root, options: { fullScreen: false, ...options } }),
  );
  stage.slider('animation.speed', {
    min: 0.2,
    max: 6,
    step: 0.2,
    value: 1,
    onInput: (v) => {
      (container.options.particles['opacity'] as { animation: { speed: number } }).animation.speed = v;
      void container.refresh();
    },
  });

  stage.say("opacity.animation: { enable, speed: 1, startValue: 'random', sync: false }");
  return stage.dispose;
};

export default mount;
