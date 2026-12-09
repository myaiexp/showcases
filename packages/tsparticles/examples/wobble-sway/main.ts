// wobble adds a side-to-side oscillation on top of the normal path
import { tsParticles, type ISourceOptions } from '@tsparticles/engine';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { hint: 'Distance is live.' });
  const card = stage.preview; // cards are 280x200: fewer, smaller particles

  const options: ISourceOptions = {
    particles: {
      number: { value: card ? 28 : 50 },
      paint: { fill: { enable: true, color: { value: '#bbf7d0' } } },
      size: { value: { min: 2, max: 5 } },
      wobble: { enable: true, distance: 30, speed: { min: -10, max: 10 } },
      move: { enable: true, speed: 1.4, direction: 'bottom', outModes: { default: 'out' } },
    },
  };
  const container = stage.own(
    await tsParticles.load({ element: stage.root, options: { fullScreen: false, ...options } }),
  );
  stage.slider('wobble.distance', {
    min: 0,
    max: 80,
    step: 5,
    value: 30,
    onInput: (v) => {
      (container.options.particles['wobble'] as { distance: number }).distance = v;
      void container.refresh();
    },
  });

  stage.say('wobble: { enable, distance: 30, speed: { min: -10, max: 10 } }');
  return stage.dispose;
};

export default mount;
