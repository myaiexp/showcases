// move.gravity pulls particles down and bounce makes them rebound
import { tsParticles, type ISourceOptions } from '@tsparticles/engine';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { hint: 'Flip inverse to throw them upwards.' });
  const card = stage.preview; // cards are 280x200: fewer, smaller particles

  const options: ISourceOptions = {
    particles: {
      number: { value: card ? 25 : 40 },
      paint: { fill: { enable: true, color: { value: ['#fb7185', '#fbbf24', '#34d399', '#60a5fa'] } } },
      size: { value: { min: 5, max: 10 } },
      bounce: { vertical: { value: { min: 0.92, max: 1 } } },
      move: {
        enable: true,
        speed: { min: 2, max: 6 },
        gravity: { enable: true, acceleration: 9.81, maxSpeed: 50, inverse: false },
        // The top edge is left open so particles flung up can come back down.
        outModes: { default: 'bounce', top: 'none' },
      },
    },
  };
  const container = stage.own(
    await tsParticles.load({ element: stage.root, options: { fullScreen: false, ...options } }),
  );
  const flip = (on: boolean): void => {
    container.options.particles.move.gravity.inverse = on;
    void container.refresh();
  };
  stage.toggle('inverse', { checked: false, onChange: flip });
  let up = false;
  stage.demo(3000, () => {
    up = !up;
    flip(up);
  });

  stage.say('move.gravity: { enable, acceleration: 9.81, maxSpeed: 50 }');
  return stage.dispose;
};

export default mount;
