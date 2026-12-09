// Emitters plugin: emitters.direction: 45 (degrees)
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
          move: { enable: true, speed: 2, outModes: { default: 'destroy' } },
        },
        emitters: {
          position: { x: 10, y: 90 },
          // An angle in degrees: 0 is right, -45 is up-right on the canvas.
          direction: -45,
          rate: { quantity: 3, delay: 0.1 },
          particles: { move: { speed: 5, angle: { value: 20, offset: 0 } } },
        },
      },
    }),
  );
  stage.say("emitters.direction: 45 (degrees)");
  return stage.dispose;
};

export default mount;
