// Collisions in "fluid" mode: a poured stream of particles settles into a sloshing pool
import { tsParticles } from '@tsparticles/engine';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { hint: 'Click to drop in more fluid.' });
  const drop = stage.preview ? 3 : 4.5;

  stage.own(
    await tsParticles.load({
      element: stage.root,
      options: {
        fullScreen: false,
        background: { color: '#04111c' },
        particles: {
          number: {
            value: stage.preview ? 90 : 220,
            // At the cap the oldest drops are deleted, so the pour can run forever.
            limit: { mode: 'delete', value: stage.preview ? 160 : 420 },
          },
          paint: { fill: { enable: true, color: { value: ['#3fa7ff', '#5cc8ff', '#a2e4ff'] } } },
          size: { value: drop },
          move: {
            enable: true,
            speed: 3,
            gravity: { enable: true, acceleration: 9.81, maxSpeed: 20 },
            // The fluid solver keeps particles inside the canvas; bounce lets the pool settle.
            outModes: 'bounce',
          },
          collisions: {
            enable: true,
            // A neighbourhood solver instead of pair impacts: density pushes particles apart
            // where they crowd and pulls them together where they thin out.
            mode: 'fluid',
            fluid: { radius: drop * 6, stiffness: 0.5, nearStiffness: 0.6, restDensity: 3 },
          },
        },
        // A steady stream poured from the upper left.
        emitters: {
          position: { x: 18, y: 5 },
          direction: 'right',
          rate: { quantity: 1, delay: stage.preview ? 0.12 : 0.06 },
          size: { width: 2, height: 0 },
          particles: { move: { speed: 4 } },
        },
        interactivity: {
          detectsOn: 'canvas',
          events: { onClick: { enable: true, mode: 'push' } },
          modes: { push: { quantity: 25 } },
        },
      },
    }),
  );

  stage.demo(3000, () => stage.ghost.click(stage.width * (0.5 + Math.random() * 0.35), stage.height * 0.2));
  stage.say("collisions.mode: 'fluid' + gravity + an emitter");
  return stage.dispose;
};

export default mount;
