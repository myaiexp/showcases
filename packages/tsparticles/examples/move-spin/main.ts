// move.spin swirls particles around a chosen point with a radius
import { tsParticles, type ISourceOptions } from '@tsparticles/engine';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx);
  const card = stage.preview; // cards are 280x200: fewer, smaller particles

  const options: ISourceOptions = {
    particles: {
      number: { value: card ? 40 : 80 },
      paint: { fill: { enable: true, color: { value: ['#c4b5fd', '#f0abfc', '#93c5fd'] } } },
      size: { value: { min: 1, max: 4 } },
      move: {
        enable: true,
        speed: 3,
        // position is the centre of the swirl, in % of the canvas; acceleration grows the radius each frame.
        spin: { enable: true, acceleration: 0.4, position: { x: 50, y: 50 } },
        outModes: { default: 'none' },
      },
    },
  };
  stage.own(await tsParticles.load({ element: stage.root, options: { fullScreen: false, ...options } }));

  stage.say('move.spin: { enable, acceleration: 0.4, position }');
  return stage.dispose;
};

export default mount;
