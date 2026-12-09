// collisions with mode fluid settle particles into a pool under gravity
import { tsParticles, type ISourceOptions } from '@tsparticles/engine';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx);
  const card = stage.preview; // cards are 280x200: fewer, smaller particles

  const options: ISourceOptions = {
    particles: {
      number: { value: card ? 70 : 160 },
      paint: { fill: { enable: true, color: { value: '#38bdf8' } } },
      size: { value: 5 },
      collisions: {
        enable: true,
        mode: 'fluid',
        fluid: { radius: 26, stiffness: 1.5, nearStiffness: 1.5, restDensity: 8, maxForce: 30, maxNeighbors: 64 },
      },
      move: {
        enable: true,
        speed: 2,
        gravity: { enable: true, acceleration: 9.81, maxSpeed: 40 },
        // The floor bounces so the pool rests on it; the top is left open.
        outModes: { default: 'bounce', top: 'none' },
      },
    },
  };
  stage.own(await tsParticles.load({ element: stage.root, options: { fullScreen: false, ...options } }));

  stage.say("collisions: { mode: 'fluid', fluid: { radius, stiffness } }");
  return stage.dispose;
};

export default mount;
