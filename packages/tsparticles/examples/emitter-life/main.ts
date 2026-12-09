// Emitters plugin: emitters.life: duration 1, delay 1.5, count 0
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
          position: { x: 50, y: 50 },
          rate: { quantity: 10, delay: 0.05 },
          // On for 0.6 s, off for 1.4 s, forever.
          life: { duration: 0.6, delay: 1.4, count: 0, wait: false },
          particles: {
            move: { speed: { min: 2, max: 6 }, direction: 'none', outModes: { default: 'destroy' } },
            life: { duration: { value: 2 }, count: 1 },
          },
        },
      },
    }),
  );
  stage.say('emitters.life: duration 1, delay 1.5, count 0');
  return stage.dispose;
};

export default mount;
