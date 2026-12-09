// Emitters plugin: emitters: rate { quantity, delay }, direction -90
import { tsParticles } from '@tsparticles/engine';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx);
  stage.own(
    await tsParticles.load({
      element: stage.root,
      options: {
        fullScreen: false,
        particles: {
          number: { value: 0 },
          paint: { fill: { enable: true, color: { value: ['#7dd3fc', '#c084fc', '#f472b6'] } } },
          size: { value: { min: 2, max: 4 } },
          opacity: { value: 0.9 },
          move: { enable: true, speed: 4, outModes: { default: 'destroy' } },
        },
        emitters: {
          // Where it sits, as a percentage of the scene.
          position: { x: 50, y: 100 },
          direction: -90, // degrees: 0 is right, -90 is up
          // quantity particles every delay seconds.
          rate: { quantity: 4, delay: 0.12 },
          // move.angle.value is the spread of the cone around the direction (default 90 degrees).
          particles: {
            move: { speed: { min: 3, max: 6 }, angle: { value: 15, offset: 0 } },
            life: { duration: { value: 3 }, count: 1 },
          },
        },
      },
    }),
  );
  stage.say('emitters: rate { quantity, delay }, direction -90');
  return stage.dispose;
};

export default mount;
