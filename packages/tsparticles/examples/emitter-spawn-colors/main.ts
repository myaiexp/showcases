// Emitters plugin: emitters.spawn.fill.color animates hue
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
          size: { value: { min: 2, max: 4 } },
          opacity: { value: 0.9 },
          move: { enable: true, speed: 4, outModes: { default: 'destroy' } },
        },
        emitters: {
          position: { x: 50, y: 100 },
          direction: -90,
          rate: { quantity: 3, delay: 0.1 },
          // Particles start red and the hue turns around the wheel as the emitter runs.
          spawn: {
            fill: {
              color: { value: { h: 0, s: 90, l: 60 }, animation: { h: { enable: true, speed: 60, sync: false } } },
            },
          },
          particles: {
            move: { speed: { min: 3, max: 6 }, angle: { value: 15, offset: 0 } },
            life: { duration: { value: 3 }, count: 1 },
          },
        },
      },
    }),
  );
  stage.say('emitters.spawn.fill.color animates hue');
  return stage.dispose;
};

export default mount;
